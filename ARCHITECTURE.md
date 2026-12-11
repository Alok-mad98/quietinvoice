# Architecture and trust boundaries

QuietInvoice has two distinct outputs: a **public transfer** and a **sealed invoice**. An agent may check the transfer without gaining access to the invoice.

```mermaid
flowchart LR
    R["Reviewer"] -->|"Public review key"| B["Payer's browser"]
    B -->|"Public token, payee and amount"| W["User wallet"]
    W -->|"User-approved test transfer"| A["Aevum Testnet"]
    B -->|"Sealed receipt via trusted channel"| R
    H["Person or verification agent"] -->|"Hash and expected public fields"| V["Rust verifier"]
    V -->|"Receipt and block reads"| A
    R -->|"Local decryption"| D["Private invoice details"]
```

## One flow, four checks

1. **Select the recipient.** The payer obtains the reviewer's public encryption key separately from the payee's wallet address. Those two identifiers serve different purposes. The prototype does not establish who controls a supplied review public key.
2. **Approve the transfer.** The wallet shows a test payment on chain 44005, using the challenge's tUSD8 token, `0x456569838f1d43009A91ebA4263147Afd7233483`. The service does not sign for the payer.
3. **Match what was paid.** The Rust API checks the RPC's chain ID, the receipt status, the canonical block and a matching ERC-20 Transfer log. The token, recipient and raw amount must match. When the caller supplies an expected sender, it must match as well. Empty, pending, unavailable and mismatched inputs do not count as payment proof.
4. **Open the invoice.** The intended reviewer decrypts the invoice locally. The browser compares the protected payment fields with the public payment fields before revealing the notes. The chain did not issue or sign those notes.

## Crypto and data handling

The payer's browser encapsulates a fresh secret for the reviewer with ML-KEM-768. It derives a non-extractable AES-256-GCM key using HKDF-SHA-256. Each seal uses a new salt and nonce. Short JSON payloads are padded to a fixed size before encryption. Version and encryption parameters are authenticated. The app refuses to open altered or unsupported envelopes.

The public transfer amount, time, wallet addresses and token remain visible. Key distribution, the user's browser, RPC access, and wallet approval are separate trust boundaries. Post-quantum protection does not cover wallet signatures. A lost review key, a compromised browser, or a malicious signer is not repaired by encryption. Do not put actual personal information in a demo invoice.

## Public verifier API

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Check service availability |
| `GET /api/config` | Get test chain and token settings, plus optional public authentication configuration |
| `POST /api/verify` | Match a transaction against `txHash`, `recipient`, decimal-string `amountRaw` and optional `sender` |

A successful response includes `verified: true` and `status: "verified"`. An HTTP response alone is not proof. Consume the structured result. Use the [agent checker](scripts/agent-verify.mjs) for a fail-closed command-line integration. It is read-only, with no wallet signing, custody, or access to a reviewer's private data.

## What was established

One project test payment for **0.01 tUSD8** settled at block **5,382,228**. A local Rust verification matched it. A fictional invoice tied to the hash opened with the intended key and failed with a different key. This test does not measure customer demand, anonymity, production reliability, or legal compliance. See [evidence](evidence/README.md).
