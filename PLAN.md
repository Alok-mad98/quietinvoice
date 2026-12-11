# QuietInvoice: product and build plan

## The problem

A small team hires a contractor. It must show the accountant that it paid the bill. If the team puts the work order on a public ledger, anyone can read it. If the team only sends a screenshot, the accountant cannot independently check the payment.

QuietInvoice puts only the stablecoin transfer on the ledger. The browser makes a separate encrypted invoice that the accountant can open.

## The smallest useful flow

1. The reviewer makes a private key and shares only the matching public key.
2. The payer enters fictional invoice details. They check the wallet address and amount.
3. The payer approves one tUSD8 test payment on QDay Aevum.
4. The Rust service verifies the payment against the official chain. A pending or wrong transfer is not a pass.
5. The reviewer opens the sealed invoice. A second key fails to open it.

## Competition

- [Folio](https://dorahacks.io/buidl/51359) also targets freelancer invoices. We focus on the reviewer access boundary, not invoice creation alone.
- [ForgeLattice](https://github.com/Deeptiman/forgelattice-pqauth) uses post-quantum authorization. We focus on the confidentiality of invoice details. We do not claim post-quantum authorization.
- The QDay public listings are not a full field count. Do not claim that QuietInvoice is first or likely to win from this sample.

## What to show the judges

- **Utility:** One person who needs to pay; one person who needs to review.
- **Originality:** Put the public receipt and private invoice side by side.
- **Aevum integration:** An explorer link to a new, confirmed project transaction (not the historical integration fixture).
- **Trust:** Open with the intended key; reject another key; show that amounts and addresses stay public.
- **Completeness:** Public source, tests, instructions, and Docker build.

This uses the same practical approach as the [hackathon guide](https://www.youtube.com/watch?v=YwANe-1W8iU): explain the problem quickly and spend the demo on the working flow.

## After the event

First test with a few finance reviewers and only fictional invoices. Measure whether they open the right receipt without exposing the review key. Next, authenticate the link between a payer and a sealed invoice with a signature and detect duplicate invoice references. Add recovery and rotation for the review key before testing with sensitive data. Never use the prototype for real funds.

## Evidence and next test

[Stripe's guide to blockchain payments](https://stripe.com/resources/more/blockchain-for-payments) describes mismatched invoices and disconnected systems in business payments. The [McKinsey and Artemis measurement](https://www.mckinsey.com/industries/financial-services/our-insights/stablecoins-in-payments-what-the-raw-transaction-numbers-miss) also finds business-to-business stablecoin use. This supports the activity, not demand for QuietInvoice.

A private PDF plus an explorer link already keeps work details off-chain. QuietInvoice adds one package that binds those details to the transaction. An agent can check the settlement without getting the invoice text. The intended reviewer can open the details with a separate key.

[PayRail](https://github.com/KLe518314/aevum-payrail) competes on Aevum invoicing and agents. [PaySeal](https://build.qorechain.io/p/payseal) describes post-quantum invoicing on QoreChain. A strong QDay demo can win on execution and clarity, not an unsupported claim of being first. We have not interviewed prospective users or measured how many judges will prefer this flow.

Next test: give three payer-reviewer pairs a fictional work order and a confirmed transfer. Compare how long it takes them to verify and share the right document against a private PDF and an explorer link. Record any wrong-recipient or wrong-receipt errors.
