<p align="center"><img src="frontend/public/brand/mark.svg" alt="QuietInvoice folded-paper mark" width="68"></p>

# QuietInvoice

**Prove the payment. Keep the work order private.**

A contractor sends a bill. Finance needs to prove it was paid. The public does not need the contractor's name or a description of the work. QuietInvoice separates those records: Aevum settles the test payment, and the browser seals the invoice for a named reviewer.

[**Inspect the real payment ↗**](https://explorer-test.qday.info/tx/0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad) · [Run the app](#run-the-app) · [Check a receipt as an agent](#for-agents) · [Privacy boundary](#what-is-private)

![QuietInvoice desktop interface, with the folded-paper courier Pip and access to the payment desk](frontend/landing-preview.png)

[**Open the Cloudflare demo**](https://quietinvoice-qday.pages.dev/)

## One repo, two surfaces

- [Public landing and Services](https://quietinvoice-qday.pages.dev/#services): explains the product without loading a wallet or showing the payment desk.
- [App sign-in](https://quietinvoice-app.pages.dev/login): the separate Privy entry point. The app opens the payment workspace only after a Privy session.
- Both builds use this repository. React and TypeScript render the screens; Rust independently checks public Aevum settlement.

The dedicated QuietInvoice Privy app has wallet login enabled. Google is disabled in its dashboard and is not offered as a working option. The public explorer proof and read-only agent command do not require sign-in.

## One payment you can check

| Fact | Project evidence |
| --- | --- |
| Network | QDay Aevum Testnet, chain **44005** |
| Transfer | **0.01 tUSD8**, or 10,000 raw units at six decimals |
| Block | **5,382,228** |
| Independent check | The Rust verifier matched the successful ERC-20 transfer against the expected token, sender, recipient, and amount. |
| Private receipt check | A fictional invoice was sealed for one reviewer. Their key opened it. A different key failed. |

The project used a local test signer for this payment. It was **not** a test of Google login or a browser-wallet signature. The [proof record](evidence/public-proof.json) and [verification guide](evidence/README.md) refer to this transaction, not an unrelated sample. This is a prototype, not a payment service for real funds.

![The 3D QuietInvoice receipt shows the public tUSD8 payment and flips to explain private work-order fields](frontend/receipt-preview.png)

## Try both sides of the receipt

1. Open the [app sign-in](https://quietinvoice-app.pages.dev/login) and connect a test wallet through Privy. In the payment desk, choose **Run no-funds example**. It does not move funds.
2. Choose **Review here**, then **Open private details**. Try an unrelated key. The payment fields stay visible, but the other key cannot open the invoice.
3. To make a new test payment, obtain a reviewer's public key through a trusted channel. Enter fictional details. Check the recipient and amount at the wallet prompt before approving.
4. Check the transfer in the explorer. Give the sealed receipt to the reviewer through a trusted channel. The reviewer keeps their private key.

## What is private?

| Public or observable | Kept out of the transaction |
| --- | --- |
| Sending and receiving addresses, token, amount, time, transaction hash and block | Work order, contractor label and invoice notes |
| The RPC and verifier receive the public payment fields they must check. | The browser encrypts the details before export. The Rust verifier does not need the plaintext or reviewer key. |

The browser uses **ML-KEM-768** to establish a shared secret, **HKDF-SHA-256** to derive an encryption key, and **AES-256-GCM** to seal the details. ML-KEM is standardized in [NIST FIPS 203](https://csrc.nist.gov/pubs/fips/203/final). This is a **post-quantum protection for invoice details**, not a claim that the wallet, chain, browser, or whole product is quantum-proof.

Anyone with a review public key can create an envelope for that reviewer. A successful decryption is not a payer signature. A verified transaction does not prove that work occurred, that an invoice is unique, or that a payer is anonymous. The prototype has not had an external security audit. [Architecture and trust boundaries →](ARCHITECTURE.md)

## For agents

A person approves the payment. An accounts-payable agent can check the public receipt without a wallet or a reviewer key. Start the local Rust service, then run:

```sh
node scripts/agent-verify.mjs --example
node scripts/agent-verify.mjs path/to/exported-receipt.json
```

The checker accepts an exported receipt or its public payment object. It sends only public fields to the local verifier, prints JSON, and exits successfully only for a verified match. It does not decrypt the invoice, sign a transaction, or pay anyone. A verification result is not a payment instruction.

## Run the app

**From source:** use Node.js 24, npm, and a recent Rust toolchain (the project was built with Rust 1.96). From the repository root:

```sh
cd frontend
npm ci
npm run build
cd ..
cargo run --locked
```

Open **http://127.0.0.1:8789**. Rust serves the React, TypeScript and Vite build. The original desk is available at `/legacy/`. Use localhost or HTTPS for browser cryptography.

**Docker alternative:**

```sh
docker build -t quietinvoice .
docker run --rm -p 127.0.0.1:8789:8789 quietinvoice
```

**Windows package:** extract the runnable archive and open `Run-QuietInvoice.cmd`. A fresh account or paid API key is not necessary for the no-funds demo. For a real test transfer, use an EVM wallet with tQDAY and tUSD8 from the [official faucet](https://faucet.qday.info/). Do not use mainnet assets.

**Privy sign-in:** The hosted app requires a real Privy session. The dedicated QuietInvoice app supports wallet login; Google was disabled when checked. See [Privy setup and limits](evidence/privy-setup.md).

## Tests

```sh
cargo test --locked
node --test tests/crypto.test.mjs
node --test tests/agent-verify.test.mjs
```

The checks distinguish the wrong chain, wrong amount, pending transactions and unavailable RPCs from a verified transfer. Crypto tests cover correct keys, unrelated keys, modified envelopes, and input limits.

## Project map

| Path | Responsibility |
| --- | --- |
| [`frontend/`](frontend/) | React + TypeScript user interface, branded assets and client-side encryption |
| [`src/`](src/) | Rust HTTP service and Aevum receipt checks |
| [`scripts/`](scripts/) | Public receipt verification for agents and developers |
| [`evidence/`](evidence/) | Real Aevum proof and reproducible verification steps |
| [`tests/`](tests/) | Crypto, agent and browser checks |
| [`web/`](web/) | Original lightweight desk and vendored browser crypto |

Built for the **Invoice Payments** track of the [QDay Aevum Builder Challenge](https://qday.io/builder-challenge). See the [pitch and demo notes](SUBMISSION.md), [product plan](PLAN.md), and [design references](DESIGN.md). Original code is released under the [MIT License](LICENSE). Third-party components retain their respective [licenses](NOTICE).

## Hosted verification

The [Cloudflare Pages demo](https://quietinvoice-qday.pages.dev/) runs the Rust verifier as WebAssembly. It independently checked the real transaction for 10,000 raw units and rejected 10,001. A verification agent can reproduce the check:

```sh
node scripts/agent-verify.mjs --cloud --example
```

The public landing does not load Privy. The separate hosted app uses the dedicated QuietInvoice Privy app for wallet sign-in.

## QDay demo video

- [Watch the demo](https://qday-video.quietinvoice-qday.pages.dev/) (captioned)
- [Download the MP4 and captions](https://github.com/Alok-mad98/quietinvoice/releases/tag/qday-demo-2026)
- [Open the separate live payment app](https://quietinvoice-app.pages.dev/login)
- [Inspect the real Aevum testnet transfer](https://explorer-test.qday.info/tx/0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad)

The video shows a fictional no-funds invoice and a separate, real 0.01 test tUSD8 transfer (block 5382228). The public ledger exposes payment addresses and amounts. ML-KEM-768 protects the reviewer-only work details, not the wallet or on-chain data.
