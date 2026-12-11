# QDay entry: QuietInvoice

## Paste into DoraHacks

**Track:** Invoice Payments

**One line:** Prove that a contractor was paid without putting their work order on-chain.

**Description:** A finance team must prove it paid a contractor. It does not need to publish the contractor's name or the reason for the payment. QuietInvoice encrypts the invoice in the browser for the intended reviewer. The payer sends test tUSD8 on QDay Aevum. A Rust service checks the public transfer. The reviewer opens the invoice with a separate private key. The amount and addresses stay public. This prototype uses test tokens only.

**Who it helps:** Small teams that pay contractors and need to give an accountant proof of payment without exposing the private terms of the work.

**Why it is different:** Standard invoice tools can show that an invoice is paid. QuietInvoice separates public payment evidence from private work details. A reviewer can test both properties, without having to trust a demo badge.

## Demo script (about 90 seconds)

1. “A field translator needs to be paid. Finance needs a receipt. The whole internet does not need their name or work order.”
2. Create a fictional invoice. Show where the public recipient and amount end and the private work details begin.
3. Use the reviewer public key. Approve one test tUSD8 payment on Aevum. Do not call the transfer confirmed until the Rust verifier checks the receipt.
4. Open the transaction in the explorer. Point to the real amount and addresses. The invoice text is not there.
5. Open the encrypted receipt with the intended review key. Try a different key. It does not open.
6. “Post-quantum encryption protects the invoice details. This is not an anonymous payment or a post-quantum wallet.”

Do not record any wallet seed, private review key, real customer data, or private desktop content.

## Entry checklist

- [x] Confirmed a new 0.01 tUSD8 transfer on Aevum. Explorer: https://explorer-test.qday.info/tx/0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad
- [x] Reviewed source: https://github.com/Alok-mad98/quietinvoice
- [x] Running demo: https://quietinvoice-qday.pages.dev/
- [ ] Add the public repository link and the test proof to the entry.
- [ ] Submit in the Invoice Payments track at https://dorahacks.io/hackathon/qday/build by December 11, 2026 at 13:30 IST.
- [ ] If selected, attend live Demo Day on December 15 at 11:30 IST.

Official challenge: https://qday.io/builder-challenge

Pitch reference: https://www.youtube.com/watch?v=YwANe-1W8iU

## Verified result

0.01 tUSD8 confirmed in Aevum block 5382228. The Rust API verified it independently. The demo used a local test signer, not Privy. A separate run checked the sealed fictional invoice with the correct reviewer key and a different key.

## QDay demo video

- [Watch the demo](https://qday-video.quietinvoice-qday.pages.dev/) (captioned)
- [Download the MP4 and captions](https://github.com/Alok-mad98/quietinvoice/releases/tag/qday-demo-2026)
- [Open the separate live payment app](https://quietinvoice-app.pages.dev/login)
- [Inspect the real Aevum testnet transfer](https://explorer-test.qday.info/tx/0xebaaeb882855afb0c7b9786b6ec43eedd4862119ddc84dbd8d9448058f5684ad)

The video shows a fictional no-funds invoice and a separate, real 0.01 test tUSD8 transfer (block 5382228). The public ledger exposes payment addresses and amounts. ML-KEM-768 protects the reviewer-only work details, not the wallet or on-chain data.
