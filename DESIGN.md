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
## Six-link reference check

All six share links below resolved to reels watched through to the end. The notes describe the original QuietInvoice adaptation, not a copy of anyone’s footage, code, or typography.

| Reel | What to check in QuietInvoice |
| --- | --- |
| [Opening](https://www.instagram.com/reel/DggL9gwqxbW/) | Replay with `?intro=1`. The folded mark appears first, the logotype slices into view, and then the heavy hero type lifts line by line. |
| [Astryx and paper grids](https://www.instagram.com/reel/DgkWfsxOCfk/) | Look for the graph-paper plate and the active menu label. Astryx Divider and theme are package integrations. |
| [Vooban services](https://www.instagram.com/reel/DgdzEbsIdqC/) | Issue, Settle, and Verify use broad staggered pale panels, outlined numerals and short descriptions. |
| [Diagonal menu](https://www.instagram.com/reel/DgbTe9aIbU8/) | The window moves down-left and the full-screen menu enters from the upper right. A narrow art strip stays on the left. Open and close reverse the same paths. |
| [60/30/10 palette](https://www.instagram.com/reel/DgA1lE8xWcG/) | Bone is dominant, ink supports it, and vermilion marks selected details. These are visual roles, not pixel quotas. |
| [Framed microtypography](https://www.instagram.com/reel/Dga6zh3T535/) | Inspect the tiny case numbers, borders and scaled labels on the document plate and filmstrip. Main text remains legible. |

The three scroll cuts are a diagonal split, a side shear, and a jagged paper peel. Scroll past the hero, Services, and Privacy to see them. The Services filmstrip scrolls through a fixed focus frame; its three buttons also work by keyboard and touch. With reduced motion on, the buttons still change the document and the decorative transitions are static.

Hallmark and Unslop are design checks, not runtime components. Hairline and Astryx are bundled libraries. The landing plate's glyph register and the opening are original visual adaptations of 23rd.dev and ReactDrops ideas; their upstream source is not bundled. 23rd.dev defines permission per item, and an applicable redistribution license was not verified for the reviewed items.

## Cinematic landing and payment workspace

- The logo opens in separate beats: mark, wordmark, then the diagonal sheets part to reveal live text. Use `?intro=1` to replay it. Escape, Tab, and Skip all leave the opening; reduced motion shows the page immediately.
- The full-screen navigation stays in a native dialog. It sweeps in diagonally as the site moves the other way. Escape closes it and returns focus.
- The Services section starts with three broad paper panels. On larger screens they layer while you scroll. The interactive document filmstrip follows as a separate illustration. Smaller screens and reduced motion use a simpler layout.
- Three full-width cuts separate the product chapters. Their panels move, but do not cover headings, links, payments or other controls.
- The hosted payment workspace remains separate from the landing page. See the app for the account overview, test payment desk, and labeled project receipt. Testnet balances and demo receipts are not personal payment history.


## Payment workspace component pass

The wallet uses the [shadcn Card registry](https://ui.shadcn.com/r/styles/new-york-v4/card.json) with local CSS. The account panel adapts the [beUI Wallet Card](https://beui.dev/components/blocks/wallet-card): actual payer selection or address copy, never a simulated balance. The [ReactDrops Liquid Glass Logo](https://reactdrops.dev/components/text-reveal/liquid-glass-logo) renders only the original QuietInvoice mark, not private wallet data. To include that optional effect, run `node scripts/prepare-reactdrops.mjs` from `frontend` before building; without it, or with reduced motion, the static mark works. The public repository does not bundle reusable ReactDrops source.

The review flow adapts the plus-icon disclosure of [BundUI Accordion](https://bundui.io/components/accordion) and the fast, localized transitions of [beUI Motion](https://beui.dev/components/motion). The unsigned draft shows amount, full recipient, and test network before the wallet prompt. Secondary notes open on demand. ThinkUI was checked as a reference index; its public pages did not provide a signed-in payment screen.
