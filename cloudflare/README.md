# QuietInvoice on Cloudflare Pages

The public story and the private workspace use different Pages projects. Use `quietinvoice-qday.pages.dev` for the public site and `quietinvoice-app.pages.dev/login` for sign-in. No domain purchase is needed. A host check in the Worker controls the role returned by `GET /api/config`. Marketing does not return an app ID. The app reads only a dedicated QuietInvoice `PRIVY_APP_ID` Pages runtime binding. Without it the app stays locked. Never use another project's identifier or a Privy app secret. Allow the exact production origin in Privy; preview origins require separate explicit configuration.

Build the Vite frontend, install the Rust wasm32-unknown-unknown target, and make Wrangler available. Supply Cloudflare credentials in the deploying process only. From PowerShell:

    ./cloudflare/prepare-and-deploy.ps1 -Role app -Branch review-split
    ./cloudflare/prepare-and-deploy.ps1 -Role marketing -Branch review-split

Preview is the default. Only after tests and approval, specify `-Branch main -Production` to update the relevant live project. Keep the previous immutable deployment URL for recovery. The script stages only the built Vite bundle, Rust WASM, the Pages Worker and routing/headers in a fresh ignored folder. No legacy desk is copied. The legacy URLs redirect to sign-in. The public Worker reads the fixed Aevum RPC and checks the canonical block and token transfer via Rust WASM; it never signs a payment. The public verifier accepts only public settlement fields at POST /api/verify. A matching transfer does not identify the author of the invoice. An RPC failure is not proof.
