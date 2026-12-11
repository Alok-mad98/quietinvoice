use super::*;

fn tx() -> String {
    format!("0x{}", "aa".repeat(32))
}
fn block_hash() -> String {
    format!("0x{}", "bb".repeat(32))
}
fn payer() -> String {
    format!("0x{}", "11".repeat(20))
}
fn payee() -> String {
    format!("0x{}", "22".repeat(20))
}
fn topic(a: &str) -> String {
    format!("0x{}{}", "00".repeat(12), &a[2..])
}
fn expected() -> Expected {
    Expected {
        tx_hash: tx(),
        recipient: payee(),
        amount_raw: "1250000".into(),
        sender: Some(payer()),
    }
}
fn receipt() -> Value {
    json!({"transactionHash":tx(),"blockNumber":"0x12","blockHash":block_hash(),"status":"0x1",
       "logs":[{"address":TOKEN,"topics":[TRANSFER,topic(&payer()),topic(&payee())],
       "transactionHash":tx(),"blockHash":block_hash(),"removed":false,"data":decimal_word("1250000").unwrap()}]})
}
#[test]
fn integer_codec_respects_uint256_bounds() {
    assert_eq!(decimal_word("1").unwrap(), format!("0x{:064x}", 1));
    assert_eq!(
        decimal_word("1000000").unwrap(),
        format!("0x{:064x}", 1_000_000)
    );
    assert_eq!(
        decimal_word(
            "115792089237316195423570985008687907853269984665640564039457584007913129639935"
        )
        .unwrap(),
        format!("0x{}", "ff".repeat(32))
    );
    for x in [
        "",
        "0",
        "01",
        "-1",
        "2.50",
        "1e6",
        "115792089237316195423570985008687907853269984665640564039457584007913129639936",
    ] {
        assert!(decimal_word(x).is_none(), "{x}");
    }
}
#[test]
fn malformed_expected_inputs_rejected() {
    let mut e = expected();
    e.recipient = ZERO.into();
    assert!(validate(&e).is_none());
    let mut e = expected();
    e.tx_hash = "0xdead".into();
    assert!(validate(&e).is_none());
    let mut e = expected();
    e.sender = Some("xyz".into());
    assert!(validate(&e).is_none());
}
#[test]
fn exact_erc20_event_required() {
    let e = expected();
    let word = validate(&e).unwrap();
    let good = receipt();
    assert!(inspect(&e, &word, &good).verified);
    for (pointer, replacement) in [
        ("/logs/0/address", json!(payer())),
        ("/logs/0/topics/0", json!(tx())),
        ("/logs/0/topics/1", json!(topic(&payee()))),
        ("/logs/0/topics/2", json!(topic(&payer()))),
        ("/logs/0/topics/1", json!(topic(ZERO))),
        ("/logs/0/topics/1", json!(format!("0x{}", "11".repeat(32)))),
        ("/logs/0/data", json!(decimal_word("1250001").unwrap())),
        ("/logs/0/removed", json!(true)),
        ("/logs/0/transactionHash", json!(block_hash())),
        ("/logs/0/blockHash", json!(tx())),
        ("/transactionHash", json!(block_hash())),
        ("/status", json!("0x0")),
        ("/logs", json!([])),
    ] {
        let mut bad = good.clone();
        *bad.pointer_mut(pointer).unwrap() = replacement;
        assert!(!inspect(&e, &word, &bad).verified, "{pointer}");
    }
}
async fn launch(router: Router) -> String {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    tokio::spawn(async move {
        let _ = axum::serve(listener, router).await;
    });
    url
}
async fn mock(chain: u64, response: Value, block: Value) -> String {
    let handle = move |Json(input): Json<Value>| {
        let receipt = response.clone();
        let block = block.clone();
        async move {
            let result = match input["method"].as_str() {
                Some("eth_chainId") => json!(format!("0x{chain:x}")),
                Some("eth_getTransactionReceipt") => receipt,
                Some("eth_getBlockByNumber") => block,
                _ => panic!("Unexpected RPC"),
            };
            Json(json!({"jsonrpc":"2.0","id":input["id"],"result":result}))
        }
    };
    launch(Router::new().route("/", post(handle))).await
}
#[tokio::test]
async fn http_entrypoint_confirms_complete_transfer_with_mocked_rpc() {
    let upstream = mock(
        CHAIN,
        receipt(),
        json!({"number":"0x12","hash":block_hash()}),
    )
    .await;
    let base = launch(app(App::new(&upstream).unwrap(), "web")).await;
    let c = reqwest::Client::new();
    let config: Value = c
        .get(format!("{base}/api/config"))
        .send()
        .await
        .unwrap()
        .json()
        .await
        .unwrap();
    assert_eq!(config["chainId"], CHAIN);
    assert_eq!(config["token"], TOKEN);
    let r = c
        .post(format!("{base}/api/verify"))
        .json(&json!({"txHash":tx(),"recipient":payee(),"amountRaw":"1250000","sender":payer()}))
        .send()
        .await
        .unwrap();
    assert_eq!(r.status(), StatusCode::OK);
    let b: Value = r.json().await.unwrap();
    assert_eq!(b["verified"], true);
    assert_eq!(b["blockNumber"], "18");
    assert_eq!(b["sender"], payer());
    assert_eq!(b["recipient"], payee());
    let invalid = c
        .post(format!("{base}/api/verify"))
        .json(&json!({"txHash":tx(),"recipient":payee(),"amountRaw":"1250000","memo":"private"}))
        .send()
        .await
        .unwrap();
    assert_eq!(invalid.status(), StatusCode::BAD_REQUEST);
    assert!(!invalid.text().await.unwrap().contains("private"));
}
#[tokio::test]
async fn wrong_chain_unknown_pending_and_reorg_never_confirm() {
    for (chain, r, b, status) in [
        (1, receipt(), Value::Null, "unavailable"),
        (CHAIN, Value::Null, Value::Null, "pending"),
        (
            CHAIN,
            receipt(),
            json!({"number":"0x12","hash":tx()}),
            "unavailable",
        ),
        (CHAIN, receipt(), Value::Null, "unavailable"),
    ] {
        let u = mock(chain, r, b).await;
        let out = evaluate(&App::new(&u).unwrap(), expected()).await;
        assert!(!out.verified);
        assert_eq!(out.status, status);
    }
}

#[tokio::test]
async fn public_routes_retain_legacy_entry_and_private_defaults() {
    let base = launch(app(App::new(RPC).unwrap(), "web")).await;
    let c = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .unwrap();
    let redirect = c.get(format!("{base}/legacy")).send().await.unwrap();
    assert_eq!(redirect.status(), StatusCode::PERMANENT_REDIRECT);
    assert_eq!(redirect.headers().get("location").unwrap(), "/legacy/");
    for path in [
        "/",
        "/legacy/",
        "/legacy/app.js",
        "/legacy/crypto.js",
        "/api/health",
    ] {
        let result = c.get(format!("{base}{path}")).send().await.unwrap();
        assert_eq!(result.status(), StatusCode::OK, "{path}");
        assert_eq!(
            result.headers().get("x-content-type-options").unwrap(),
            "nosniff"
        );
        assert!(result.headers().get("content-security-policy").is_some());
    }
    let absent = c.get(format!("{base}/.env")).send().await.unwrap();
    assert_eq!(absent.status(), StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn privy_login_is_explicit_and_never_expands_legacy_or_api_policy() {
    let dummy = "cm00000000000000000000000";
    assert_eq!(public_privy_id(dummy).as_deref(), Some(dummy));
    for wrong in [
        "",
        "wallet-private-key",
        "privy_app_secret:do-not-publish",
        &"a".repeat(64),
    ] {
        assert_eq!(public_privy_id(wrong), None);
    }
    let c = reqwest::Client::new();
    for enable in [false, true] {
        let mut state = App::new(RPC).unwrap();
        if enable {
            state.privy_app_id = public_privy_id(dummy);
        }
        let base = launch(app(state, "web")).await;
        let config: Value = c
            .get(format!("{base}/api/config"))
            .send()
            .await
            .unwrap()
            .json()
            .await
            .unwrap();
        assert_eq!(
            config.get("privyAppId").and_then(Value::as_str),
            enable.then_some(dummy)
        );
        for (path, expected) in [("/", enable), ("/legacy/", false), ("/api/config", false)] {
            let r = c.get(format!("{base}{path}")).send().await.unwrap();
            let csp = r
                .headers()
                .get("content-security-policy")
                .unwrap()
                .to_str()
                .unwrap();
            assert_eq!(csp.contains("https://auth.privy.io"), expected);
            assert!(!csp.contains("unsafe-eval"));
        }
    }
}
