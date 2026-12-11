//! QuietInvoice read-only payment verifier. No signing keys, invoices, or database.
use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, State, rejection::JsonRejection},
    http::{HeaderValue, StatusCode, header},
    middleware::{self, Next},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{env, net::SocketAddr, path::Path, sync::Arc, time::Duration};
use tokio::sync::Semaphore;
use tower_http::services::ServeDir;

const CHAIN: u64 = 44005;
const RPC: &str = "https://rpc-test.qday.info";
const TOKEN: &str = "0x456569838f1d43009A91ebA4263147Afd7233483";
const EXPLORER: &str = "https://explorer-test.qday.info/tx/";
const TRANSFER: &str = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const ZERO: &str = "0x0000000000000000000000000000000000000000";

#[derive(Clone)]
struct App {
    http: reqwest::Client,
    rpc: String,
    slots: Arc<Semaphore>,
    privy_app_id: Option<String>,
}

impl App {
    fn new(rpc: &str) -> Result<Self, reqwest::Error> {
        Ok(Self {
            http: reqwest::Client::builder()
                .connect_timeout(Duration::from_secs(4))
                .timeout(Duration::from_secs(8))
                .redirect(reqwest::redirect::Policy::none())
                .build()?,
            rpc: rpc.to_string(),
            slots: Arc::new(Semaphore::new(12)),
            privy_app_id: None,
        })
    }
    async fn call(&self, method: &str, params: Value) -> Result<Value, ()> {
        let request = json!({"jsonrpc":"2.0","id":1,"method":method,"params":params});
        let mut response = self
            .http
            .post(&self.rpc)
            .json(&request)
            .send()
            .await
            .map_err(|_| ())?;
        if !response.status().is_success() {
            return Err(());
        }
        let mut bytes = Vec::new();
        while let Some(chunk) = response.chunk().await.map_err(|_| ())? {
            if bytes.len().saturating_add(chunk.len()) > 1_048_576 {
                return Err(());
            }
            bytes.extend_from_slice(&chunk);
        }
        let envelope: Value = serde_json::from_slice(&bytes).map_err(|_| ())?;
        if envelope.get("jsonrpc").and_then(Value::as_str) != Some("2.0")
            || envelope.get("id").and_then(Value::as_u64) != Some(1)
            || envelope.get("error").is_some()
        {
            return Err(());
        }
        envelope.get("result").cloned().ok_or(())
    }
}

#[derive(Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Expected {
    tx_hash: String,
    recipient: String,
    amount_raw: String,
    sender: Option<String>,
}

#[derive(Serialize, Default, Debug)]
#[serde(rename_all = "camelCase")]
struct Check {
    verified: bool,
    status: &'static str,
    message: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    tx_hash: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    block_number: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    sender: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    recipient: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    amount_raw: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    explorer_url: Option<String>,
}

impl Check {
    fn result(status: &'static str, message: &'static str) -> Self {
        Self {
            status,
            message,
            ..Default::default()
        }
    }
    fn invalid() -> Self {
        Self::result(
            "invalid",
            "Send only a transaction hash, a recipient, a positive raw token amount, and an optional sender.",
        )
    }
    fn unavailable() -> Self {
        Self::result(
            "unavailable",
            "The Aevum node could not confirm this payment. Try again.",
        )
    }
    fn pending() -> Self {
        Self::result(
            "pending",
            "The transaction is not in a confirmed block yet. Check again.",
        )
    }
    fn mismatch(msg: &'static str) -> Self {
        Self::result("mismatch", msg)
    }
    fn http(self) -> (StatusCode, Json<Self>) {
        let code = match self.status {
            "invalid" => StatusCode::BAD_REQUEST,
            "unavailable" => StatusCode::SERVICE_UNAVAILABLE,
            "pending" => StatusCode::ACCEPTED,
            _ => StatusCode::OK,
        };
        (code, Json(self))
    }
}

fn hex_of(v: &str, digits: usize) -> bool {
    v.len() == digits + 2
        && v.starts_with("0x")
        && v.as_bytes()[2..].iter().all(u8::is_ascii_hexdigit)
}
fn address(v: &str) -> bool {
    hex_of(v, 40) && !v.eq_ignore_ascii_case(ZERO)
}
fn quantity(v: &Value) -> Option<u64> {
    let x = v.as_str()?.strip_prefix("0x")?;
    if x.is_empty() || x.len() > 16 || (x.len() > 1 && x.starts_with('0')) {
        return None;
    }
    u64::from_str_radix(x, 16).ok()
}
/// Convert a canonical decimal uint256 into a 32-byte ABI word. No floating point.
fn decimal_word(v: &str) -> Option<String> {
    if v.is_empty() || v.len() > 78 || v.starts_with('0') || !v.bytes().all(|b| b.is_ascii_digit())
    {
        return None;
    }
    let mut out = [0u8; 32];
    for c in v.bytes() {
        let mut carry = (c - b'0') as u16;
        for byte in out.iter_mut().rev() {
            let next = u16::from(*byte) * 10 + carry;
            *byte = (next & 255) as u8;
            carry = next >> 8;
        }
        if carry != 0 {
            return None;
        }
    }
    use std::fmt::Write;
    let mut word = String::from("0x");
    for byte in out {
        write!(word, "{byte:02x}").ok()?;
    }
    Some(word)
}
fn indexed_address(v: &Value) -> Option<String> {
    let word = v.as_str()?;
    if !hex_of(word, 64) || !word[2..26].bytes().all(|b| b == b'0') {
        return None;
    }
    let a = format!("0x{}", &word[26..].to_ascii_lowercase());
    address(&a).then_some(a)
}
fn same(v: &Value, expected: &str) -> bool {
    v.as_str().is_some_and(|s| s.eq_ignore_ascii_case(expected))
}
fn validate(e: &Expected) -> Option<String> {
    if !hex_of(&e.tx_hash, 64)
        || !address(&e.recipient)
        || e.sender.as_ref().is_some_and(|s| !address(s))
    {
        return None;
    }
    decimal_word(&e.amount_raw)
}
fn inspect(e: &Expected, word: &str, receipt: &Value) -> Check {
    if !same(&receipt["transactionHash"], &e.tx_hash) {
        return Check::unavailable();
    }
    match quantity(&receipt["status"]) {
        Some(1) => (),
        Some(0) => return Check::mismatch("The transaction failed. No payment was made."),
        _ => return Check::unavailable(),
    }
    let Some(block) = quantity(&receipt["blockNumber"]) else {
        return Check::unavailable();
    };
    let Some(logs) = receipt["logs"].as_array() else {
        return Check::unavailable();
    };
    for l in logs {
        if !same(&l["address"], TOKEN) || l["removed"] == true || !same(&l["data"], word) {
            continue;
        }
        if l.get("transactionHash").is_some() && !same(&l["transactionHash"], &e.tx_hash) {
            continue;
        }
        if l.get("blockHash").is_some()
            && !same(&l["blockHash"], receipt["blockHash"].as_str().unwrap_or(""))
        {
            continue;
        }
        let Some(t) = l["topics"].as_array() else {
            continue;
        };
        if t.len() != 3 || !same(&t[0], TRANSFER) {
            continue;
        }
        let (Some(from), Some(to)) = (indexed_address(&t[1]), indexed_address(&t[2])) else {
            continue;
        };
        if !to.eq_ignore_ascii_case(&e.recipient)
            || e.sender
                .as_ref()
                .is_some_and(|s| !from.eq_ignore_ascii_case(s))
        {
            continue;
        }
        return Check {
            verified: true,
            status: "verified",
            message: "The Aevum ledger confirms a matching tUSD8 transfer.",
            tx_hash: Some(e.tx_hash.to_ascii_lowercase()),
            block_number: Some(block.to_string()),
            sender: Some(from),
            recipient: Some(to),
            amount_raw: Some(e.amount_raw.clone()),
            explorer_url: Some(format!("{EXPLORER}{}", e.tx_hash.to_ascii_lowercase())),
        };
    }
    Check::mismatch("The receipt does not contain the expected tUSD8 transfer.")
}
async fn evaluate(app: &App, e: Expected) -> Check {
    let Some(word) = validate(&e) else {
        return Check::invalid();
    };
    let Ok(_permit) = app.slots.try_acquire() else {
        return Check::unavailable();
    };
    let Ok(chain) = app.call("eth_chainId", json!([])).await else {
        return Check::unavailable();
    };
    if quantity(&chain) != Some(CHAIN) {
        return Check::unavailable();
    }
    let Ok(receipt) = app
        .call("eth_getTransactionReceipt", json!([e.tx_hash]))
        .await
    else {
        return Check::unavailable();
    };
    if receipt.is_null() {
        return Check::pending();
    }
    let checked = inspect(&e, &word, &receipt);
    if !checked.verified {
        return checked;
    }
    let Some(hash) = receipt["blockHash"].as_str().filter(|x| hex_of(x, 64)) else {
        return Check::unavailable();
    };
    let Ok(block) = app
        .call(
            "eth_getBlockByNumber",
            json!([receipt["blockNumber"], false]),
        )
        .await
    else {
        return Check::unavailable();
    };
    if block.is_null()
        || !same(&block["hash"], hash)
        || quantity(&block["number"]) != quantity(&receipt["blockNumber"])
    {
        return Check::unavailable();
    }
    checked
}
async fn verify(
    State(app): State<App>,
    body: Result<Json<Expected>, JsonRejection>,
) -> impl IntoResponse {
    match body {
        Ok(Json(e)) => evaluate(&app, e).await.http(),
        Err(_) => Check::invalid().http(),
    }
}
// Public Privy app IDs are CUID-like. Never accept a secret, key, or arbitrary
// string for publication. There is no dotenv loader and no signing configuration.
fn public_privy_id(value: &str) -> Option<String> {
    let v = value.trim();
    (v.starts_with('c')
        && (20..=40).contains(&v.len())
        && v.bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit()))
    .then(|| v.to_owned())
}
async fn config(State(app): State<App>) -> Json<Value> {
    let mut value = json!({"chainId":CHAIN,"rpcUrl":RPC,"token":TOKEN,"decimals":6,"explorerTxBase":EXPLORER,"symbol":"tUSD8","network":"Aevum Testnet"});
    if let Some(id) = app.privy_app_id {
        value["privyAppId"] = Value::String(id);
    }
    Json(value)
}
const DEFAULT_CSP: &str = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
// A fixed policy for opt-in browser login only. The QDay verifier never talks to
// Privy. No third-party signing scripts, analytics, or arbitrary RPC origins.
const PRIVY_CSP: &str = concat!(
    "default-src 'self'; script-src 'self' https://challenges.cloudflare.com; ",
    "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://explorer-api.walletconnect.com; ",
    "frame-src https://auth.privy.io https://verify.walletconnect.com https://verify.walletconnect.org https://challenges.cloudflare.com; ",
    "child-src https://auth.privy.io https://verify.walletconnect.com https://verify.walletconnect.org; ",
    "connect-src 'self' https://auth.privy.io https://rpc-test.qday.info https://explorer-api.walletconnect.com ",
    "wss://relay.walletconnect.com wss://relay.walletconnect.org wss://www.walletlink.org; ",
    "worker-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
);
async fn health() -> Json<Value> {
    Json(json!({"ok":true,"service":"quietinvoice","readOnly":true}))
}
async fn headers(State(app): State<App>, req: axum::extract::Request, next: Next) -> Response {
    // A slash is essential for legacy HTML's relative scripts and styles.
    if req.uri().path() == "/legacy" {
        return axum::response::Redirect::permanent("/legacy/").into_response();
    }
    let api = req.uri().path().starts_with("/api/");
    let allow_privy =
        app.privy_app_id.is_some() && !api && !req.uri().path().starts_with("/legacy/");
    let mut res = next.run(req).await;
    res.headers_mut().insert(
        "x-content-type-options",
        HeaderValue::from_static("nosniff"),
    );
    res.headers_mut()
        .insert("referrer-policy", HeaderValue::from_static("no-referrer"));
    res.headers_mut().insert(
        "content-security-policy",
        HeaderValue::from_static(if allow_privy { PRIVY_CSP } else { DEFAULT_CSP }),
    );
    res.headers_mut()
        .insert("x-frame-options", HeaderValue::from_static("DENY"));
    if api {
        res.headers_mut()
            .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    }
    res
}
fn app(state: App, web: &str) -> Router {
    Router::new()
        .route("/api/config", get(config))
        .route("/api/verify", post(verify))
        .route("/api/health", get(health))
        .nest_service(
            "/legacy",
            ServeDir::new("web").append_index_html_on_directories(true),
        )
        .fallback_service(ServeDir::new(web).append_index_html_on_directories(true))
        .layer(DefaultBodyLimit::max(2048))
        .layer(middleware::from_fn_with_state(state.clone(), headers))
        .with_state(state)
}
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".into());
    let port = env::var("PORT").unwrap_or_else(|_| "8789".into());
    let listen: SocketAddr = format!("{host}:{port}").parse()?;
    // Serve only the intended application assets, never the repository or a dotenv file.
    let web = if Path::new("frontend/dist/index.html").is_file() {
        "frontend/dist"
    } else {
        "web"
    };
    let listener = tokio::net::TcpListener::bind(listen).await?;
    println!(
        "QuietInvoice: http://{} (Aevum testnet, no signing keys)",
        listener.local_addr()?
    );
    let mut state = App::new(RPC)?;
    if web == "frontend/dist"
        && let Ok(value) = env::var("PRIVY_APP_ID")
    {
        state.privy_app_id = public_privy_id(&value);
        if state.privy_app_id.is_none() {
            eprintln!("Privy login disabled: a valid public app ID is required.");
        }
    }
    axum::serve(listener, app(state, web)).await?;
    Ok(())
}

#[cfg(test)]
mod tests;
