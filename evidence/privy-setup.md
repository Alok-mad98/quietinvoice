# Wallet access

## What users can do

- On the hosted app, sign in first. In the desk, the fictional encrypted example needs no funds and sends no payment.
- Connect a browser wallet to pay on the Aevum testnet. The wallet asks for approval. The server does not sign for site visitors.
- Choose **Sign in with Privy** to see the methods enabled for this app. The browser loads the SDK only on demand. If the Privy app supports Google, the dialog offers Google. It can create an embedded EVM wallet for a new user who has no wallet. This wallet needs its own test tokens.
- Signing in does not grant access to private invoices. The private reviewer key, not a Google session, opens the invoice.
- The SDK checks its public app configuration. The UI does not offer Google when the Privy app has it turned off. A connected test wallet must authenticate through the dedicated Privy app before the hosted desk opens. Buttons never simulate a successful login.

## Local setup

The Rust server reads **PRIVY_APP_ID**. Use your Privy project's *public app ID*. Start the local server from the project directory with this environment variable set only for that process. Do not place a wallet key, Privy app secret, or Google client secret in a browser file, Git repository, or Vite environment variable. No credential file is needed in the frontend. The returned /api/config JSON contains at most the public ID for Privy integration.

In the Privy dashboard, select the correct app. Check allowed domains for the local origin or the final public HTTPS origin. Under embedded-wallet and login settings, enable any methods and wallets the project needs. For Google login, enable Google in **Login Methods** and follow Privy's Google setup. Do not edit another project's allowed origins to make a demo pass.

**Verified on December 11, 2026:** The provided public client configuration returned HTTP 200 for http://127.0.0.1:8789. The service indicated that wallet authentication was enabled and Google OAuth was disabled. No dashboard settings were changed. No human Google login, external-wallet signature, or Privy-embedded-wallet payment is claimed as tested.

## Network boundary

The frontend's runtime app ID comes from same-origin /api/config. It does not load Privy until the user requests it. Only the official Privy app-config origin receives the public app ID. Browser invoice decryption does not depend on Privy. Aevum (chain 44005) is the sole configured chain. Wallet addresses and payment amounts remain public.

The Rust host uses a separate opt-in authentication content security policy. Do not add an unrestricted connect-src or script-src. Match final production origins to the owner-authorized Privy app and test them before release. With no public Privy app ID, the hosted sign-in stays locked. Read-only public receipt verification remains available.

Official references:
- https://docs.privy.io/basics/react/setup
- https://docs.privy.io/basics/react/advanced/configuring-evm-networks
- https://docs.privy.io/basics/react/advanced/automatic-wallet-creation
- https://docs.privy.io/basics/get-started/dashboard/configure-login-methods
- https://docs.privy.io/security/implementation-guide/content-security-policy

## Release check: dedicated app required

The public config for the previously supplied app identifies it as LastSeenIMD, not QuietInvoice. Wallet login is on for that app; Google login is off. Do not deploy its ID or change its settings. A successful CORS response is not proof of a working sign-in.

Use a separate QuietInvoice app in https://dashboard.privy.io/. Configure wallet and Google login, and add https://quietinvoice-app.pages.dev as an allowed origin. The marketing site does not authenticate visitors. Configure only the dedicated public app ID on the application host; never send secrets to the browser. Verify Google login, wallet login, a direct signed-out workspace visit, and logout before describing the flow as tested.
