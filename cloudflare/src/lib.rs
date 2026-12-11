//! Pure Rust classifier, compiled into the Pages Function. No wallet or signing key.
use serde::{Deserialize,Serialize}; use serde_json::{Value,json};
include!(concat!(env!("OUT_DIR"),"/native_core.rs"));
const MAX:usize=1_200_000;
static mut INPUT:[u8;MAX]=[0;MAX]; static mut OUTPUT:[u8;4096]=[0;4096];
// A new WebAssembly instance owns these buffers for each check. No shared memory.
#[unsafe(no_mangle)] pub extern "C" fn input_ptr()->*mut u8 { (&raw mut INPUT).cast::<u8>() }
#[unsafe(no_mangle)] pub extern "C" fn output_ptr()->*mut u8 { (&raw mut OUTPUT).cast::<u8>() }
fn process(v:Value)->Value {
 let Ok(e)=serde_json::from_value::<Expected>(v["expected"].clone()) else{return json!(Check::invalid())};
 let Some(word)=validate(&e) else{return json!(Check::invalid())};
 if v["stage"]=="input"{return json!({"status":"accepted","verified":false})}
 if quantity(&v["chain"])!=Some(CHAIN){return json!(Check::unavailable())}
 let r=&v["receipt"]; if r.is_null(){return json!(Check::pending())}
 let checked=inspect(&e,&word,r); if !checked.verified{return json!(checked)}
 let Some(hash)=r["blockHash"].as_str().filter(|x|hex_of(x,64)) else{return json!(Check::unavailable())};
 let b=&v["block"]; if b.is_null() || !same(&b["hash"],hash) || quantity(&b["number"])!=quantity(&r["blockNumber"]){return json!(Check::unavailable())}
 json!(checked)
}
#[unsafe(no_mangle)] pub extern "C" fn classify(n:usize)->usize {
 if n>MAX{return 0}
 let raw=unsafe{std::slice::from_raw_parts(input_ptr(),n)};
 let reply=serde_json::from_slice(raw).map(process).unwrap_or_else(|_|json!(Check::invalid()));
 let Ok(out)=serde_json::to_vec(&reply) else{return 0}; if out.len()>4096{return 0}
 unsafe{std::ptr::copy_nonoverlapping(out.as_ptr(),output_ptr(),out.len())}; out.len()
}
