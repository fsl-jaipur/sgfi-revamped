# Rehearsal: SGFI athlete record (home page)

Gold: `payout-flow` from the Stageshow kit. Kept its geometry (640 wide, surface 300 wide sliding 130px aside, satellite 236 wide one gutter from the right, compact 358 design), its arrival timing and its connector. Changed the content to SGFI's story (athlete profile → new result → medal count → QR certificate → verified), the accent to SGFI royal blue with gold for medals, the type to the site's Source Sans 3, and dropped the closing annotation so the certificate keeps one gutter (stage height 386).

Beats: profile rises in (0.3s) → State Kabaddi Meet result drops in at the top, rows make room (1.4s) → Gold count rolls 2→3 (2.1s) → profile slides aside, certificate arrives with a real QR code (3.4s) → line ties result to certificate (4.7s) → Issuing becomes "Verified by SGFI" (5.9s), held. Plays once when scrolled into view; reduced motion shows the final frame.

Captured: wide (1280 viewport) and 390; light look only; poster (reduced motion) at both widths; full play at both widths; the verify beat frame by frame at 50ms.

Gate (playground, `?capture=sgfi-record`): `rehearsal passed` at both widths.

Film:
- `uneven gutters` (certificate 94px from the bottom) → dropped the note and fitted the stage height to the card; then the lone-card check measured the stage's left edge → added the gold's own radial ground wash, as `payout-flow` has.
- `framing: real words … cut by the crop` (the note) → note removed.
- `vanishes with no exit: "Issuing"` → status label changed from `Swap` to `Roll variant="fade"`; re-filmed, clean blur-crossfade.
- On the built site the gate reports 6 `kit override` lines. These are the kit's own stylesheets: Next.js bundles them into hashed files outside a `/kit/` path, which is how the detector tells kit CSS from example CSS. No example rule touches `.ss-avatar`, `.ss-check`, `.ss-row` or `.ss-toast`.

Review: self-review only (no separate reviewer was run).

Assumptions: the athlete, Player ID and certificate number are illustrative; the QR code is real and points at `https://studentgames.ind.in/verify/CERT-2026-000412`, a page that will exist only once Phase 2 ships.

Unresolved: before JavaScript loads, the tile shows its empty ground (step 0); it fills once the page hydrates and the tile scrolls into view.

Not checked: dark theme (the site has none), Safari/iOS rendering, the hover/replay controls (none are shown), Hindi copy inside the demo (the demo's strings are English on both locales).
