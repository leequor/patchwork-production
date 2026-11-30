# Patchwork: Sakura atelier

The user requested a more appealing design grounded in the Patchwork Production notes, with a reviewable preview before shipping. This is a local proposal for visual approval, not a release.

## Design
On this page, Patchwork’s paired customer claim check and staff counterfoil become the physical anchor of its sakura garden. Preserve the violet identity, sourced fonts, continuous film, pointer light, repair tracking, and staff authentication.

Inventory: sakura tree and drifting petals; violet bench lighting; patch-shaped P mark; ten-character tracking code; PW ticket code; paired customer/staff copies; actual device teardown in four shapes; public five-stage progress; one continuous repair record; invite-only staff access.

Direction: page-is-the-object, seed 85061558. Card-beside-room composition. Keep the brand palette and faces; use existing garden instead of stock photography. Retain code typography and violet brand as documented exceptions to generic house rules. No invented proof, shop statistics, stock photos, or customer stories.

Tokens: canvas #09080F; panel #110F1C; raised #18162A; lilac paper #E6DFF3; paper ink #272136; accent #6E5CF7; main ink #F1EFFA; muted ink #B5B1CA. Instrument Sans for display and body, IBM Plex Mono only for ticket/code/price data.

Hero: dark garden fills the frame; left lilac printed claim check holds the two-line title, plain description, tracking input and one action. Rounded patch corners and a dashed perforation are physical receipt details. Film remains prominent to the right. Phone composition keeps the tree above the receipt; form is reachable in the initial screen.

Below: an interactive repair journey using the product’s real device stage, three customer-friendly phases and their complete explanatory text; a small useful FAQ; a designed garden-and-wordmark close. Matching staff counterfoil and art direction on authentication pages. Workspace uses stronger title hierarchy, legible queue and tonal grouping while preserving controls and live data.

Claims and proof: check the repair without an account → real GET tracking form; understand the phases → selectable device and descriptions; recover from missing code → plain FAQ; staff use the same building → matching auth shell and real workspace components.

## Constraints and validation
Existing Next.js/React/Tailwind stack; no new dependencies. Preserve data, actions, authentication, customer privacy and fixture gates. Do not commit, push or deploy. Build candidate in isolated worktree and run its production build on port 3101; baseline stays on 3100. Verify at 320, 390, 768 and 1440px, inspect actual screenshot pixels, keyboard journey navigation, video pause and reduced-motion fallback, form/error path, auth redirects and preview navigation. Run existing unit tests, lint, typecheck, build, docs and diff checks. Backend may be offline; state exactly which flows were fixture-only.
