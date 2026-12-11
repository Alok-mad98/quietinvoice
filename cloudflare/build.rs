// Source synchronization is fail-closed: the edge reuses the native Rust receipt validator.
use std::{env, fs, path::PathBuf};
fn section<'a>(src: &'a str, from: &str, to: &str) -> &'a str {
    let a=src.find(from).expect("native verifier start marker");
    let b=a+src[a..].find(to).expect("native verifier end marker");
    &src[a..b]
}
fn main(){
    println!("cargo:rerun-if-changed=../src/main.rs");
    let native=fs::read_to_string("../src/main.rs").unwrap();
    let htmlfree = format!("{}\n{}\n}}\n{}",
        section(&native,"const CHAIN:","#[derive(Clone)]"),
        section(&native,"#[derive(Deserialize, Debug, Clone)]","    fn http(self)"),
        section(&native,"fn hex_of(","async fn evaluate("));
    fs::write(PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("native_core.rs"),htmlfree).unwrap();
}
