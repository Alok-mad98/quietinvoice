# QuietInvoice design notes

The product name describes the privacy boundary: the invoice details are quiet, not the transfer. The folded-Q mark and Pip, the paper courier, are original project assets in `frontend/public/brand/`.

## Design system

- **60/30/10:** bone or charcoal for the large surfaces, the other for contrast and secondary sections, and vermilion for small highlights and actions. A status also has a label; color does not carry the meaning alone.
- **Story:** make a payment, inspect the public proof, then open the private invoice. The navigation uses a diagonal cut. Opening and scroll reveals do not block controls. Reduced-motion users can use the same flow.
- **References:** [Hallmark](https://github.com/nutlope/hallmark) and [Unslop](https://github.com/heydamir/unslop) for a focused layout; [Astryx](https://github.com/meta/astryx) for control and state patterns; [Hairline](https://github.com/lucasmarkes/hairline) for the layered line art direction; [23rd.dev](https://www.23rd.dev/) for logo, type, and edge-motion references; [Vooban](https://vooban.com/) for a services section that uses clear numbered rows instead of a card grid. A reference is not a claim that its code is bundled.

## Payment boundary

The demo wallet signs only the Aevum test transfer. It is not installed in the website. Privy and external wallets are user sign-in or signing routes, not permission for the server to move funds. The Rust backend is a read-only verifier. Never put a review private key, wallet key, seed phrase or provider app secret in a browser build.

## Motion references reviewed

- [Website opening studies](https://www.instagram.com/reel/DggL9gwqxbW/): assemble the letters, raise the mark, and reveal the page with a short wipe.
- [Diagonal full-screen navigation](https://www.instagram.com/reel/DgbTe9aIbU8/): move the page and the menu in different diagonal directions.
- [Portfolio motion](https://www.instagram.com/reel/Dgdf7OCBXHL/): use a small dot-matrix reveal as a transition, not as a surface behind every bit of text.
- [The 60/30/10 palette](https://www.instagram.com/reel/DgA1lE8xWcG/): use the accent sparingly.

Four shared links resolved. The third share link did not open. These notes describe the reviewed captions and available visuals, not a full playthrough of all five links.