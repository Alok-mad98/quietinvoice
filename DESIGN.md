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

Four share links resolved and were played to the end in the public Instagram player at normal speed. The third share link remained unavailable. Monid did not return a video.
The full-screen menu uses opposing diagonal movement: the page moves down-left as the menu enters from the upper right. Closing reverses that movement. Reduced-motion mode shows and closes the same menu without translation.

## December 11 reference pass

| Reference | Applied to QuietInvoice |
| --- | --- |
| [Masked wordmark examples](https://www.instagram.com/reel/DggL9gwqxbW/) | A brief horizontal slice reveals the brand lettering. The login button stays visible and usable. |
| [Design tools on a paper grid](https://www.instagram.com/reel/DgkWfsxOCfk/) | Graph-paper micrographics and a small registration mark, not a copy of the showcased sites. |
| [Services section studies](https://www.instagram.com/reel/DgdzEbsIdqC/) | The Vooban example informs the pale offset service panels, large thin numbers and short descriptions. |
| [Navigation approaches](https://www.instagram.com/reel/DgbTe9aIbU8/) | The existing full-screen menu and landing content move in opposite diagonal directions. |
| [60/30/10 palettes](https://www.instagram.com/reel/DgA1lE8xWcG/) | Bone and ink carry the large surfaces. Vermilion leads to the primary Log in action. |

Instagram restricted access to the sixth reel, so this pass does not claim to use it. Actual component dependencies remain Astryx and Hairline. Hallmark and Unslop guide review. The [23rd.dev terms](https://www.23rd.dev/terms) defer to each item's license, and we did not find a redistribution license for the checked registry items. Our related motion effects are original. The signed-in app and its parallax are unchanged.

## Logo-first opening and document study

The opening shows the QuietInvoice mark and sliced wordmark before the bold headline lifts into place. A short diagonal transition leads into the landing page. Reduced-motion visitors get the static view. Add `?intro=1` to replay the opening without losing the static option.

The menu pairs original receipt art with named links. The Services page also uses an original narrow document stack with quiet labels, based on the composition visible in the [Selected Work reference](https://www.instagram.com/p/DgxlZJhoz0e/). The frames and code from the source are not copied. The app and wallet setup are unchanged.
### Filmstrip refinement

The original Services figure uses a straight vertical strip with fixed registration marks, one crisp center card, and quieter neighbors. The strip rises once as it enters view and is static with reduced motion. A pale ruled sheet and small framed imprint bring in the paper and typographic references without changing how people read payment fields.