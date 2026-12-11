# QuietInvoice on Cloudflare Pages

The frontend and a read-only verifier run at the same origin. Pages serves the React build and legacy fallback. A small Pages Function fetches data from the fixed official Aevum RPC. Rust compiled to WebAssembly validates user inputs and the tUSD8 Transfer log using the native backend's `Expected`, `Check`, `validate`, and `inspect` implementation. The edge also checks the canonical block hash and number. There is no signing endpoint, arbitrary RPC URL, invoice plaintext, key storage, or database.

## Reproduce on Windows

1. Build the frontend first (`cd frontend`, `npm ci`, `npm run build`).
2. Install the `wasm32-unknown-unknown` Rust target and Wrangler CLI. The tested Wrangler version is 4.90.1.
3. Set Cloudflare's standard CLI environment variables for this process (do not save them in the repository).
4. Run `cloudflare/prepare-and-deploy.ps1`. The script stages only the built site, the legacy public app, and the compiled verifier in a fresh ignored directory. It deploys to an existing Pages project named `quietinvoice-qday`.
5. Test `GET /api/health`, `GET /api/config`, and `POST /api/verify`. Use `application/json` and only public settlement fields. Verification requires a working official RPC; an outage is not confirmation.

The public demo uses no embedded wallet key and does not rely on Privy sessions. Use an injected test wallet for a new transfer. The public proof can be viewed without a login or payment. One official RPC is a trust dependency, and a matching transfer does not authenticate the author of an invoice.
