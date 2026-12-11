# Aevum payment proof

On December 11, 2026 at 05:36:58 UTC, QuietInvoice sent **0.01 test tUSD8** on QDay Aevum. [View the transaction](https://explorer-test.qday.info/tx/0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad).

- Chain ID **44005**. Official tUSD8 token `0x456569838f1d43009A91ebA4263147Afd7233483`, six decimals.
- Block **5,382,228**. The Rust API verified the exact token, amount, and addresses. See the [public proof summary](public-proof.json).
- The project encrypted a fictional invoice bound to the transaction. The intended reviewer key opened it. A different key failed.
- The demo used an approved local test signer. It did not test Privy login or a browser wallet signature. The service did not receive the signing key.

## Check it without sending funds

Get the sender and recipient from the public transaction's token transfer. From the repository root, run:

```sh
node scripts/aevum-evidence.mjs SENDER RECIPIENT 0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad --check
```

Use Node 20 or later. It does not need a key, wallet connection, or token balance. The expected raw amount is 10,000. The chain does not prove who wrote the invoice. The transfer's amount, addresses, and time are public.

The separate `external-rpc-fixture.json` is an older third-party verification sample. It is not the QuietInvoice payment. Never use mainnet or real funds for this demo.
