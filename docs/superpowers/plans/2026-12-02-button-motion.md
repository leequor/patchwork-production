# Patchwork interaction polish implementation plan

**Goal:** Improve the existing Sakura design, give controls distinct purposeful feedback, expose the sign-in tree, and ship the verified result.

**Architecture:** Preserve the current Next.js, React and CSS system. Add scoped auth art direction and a sitewide motion stylesheet with semantic overrides. No new dependencies or auth/data changes.

**Context:** Obsidian sessions from November 24 and November 30 establish lilac receipts, quiet violet workspaces, a visible Sakura tree, direct language and reduced-motion posters. The user authorized implementation and production shipping on December 2.

## Design

Keep canvas #09080f, panel #110f1c, paper #e6dff3, ink #f1effa and accent #9c8bff. Retain Instrument Sans and IBM Plex Mono for identifiers. Preserve existing page layout and record density. The tree is the memorable element: brighter canopy, more deliberate crop, with scrims localized behind words.

Controls respond according to action: primary action compresses and advances its icon; secondary lifts subtly; navigation traces a line; toggles change their icon; dismissal turns its icon; tabs and selected rows settle into their selected state. Baseline native-button feedback covers remaining controls. Hover is restricted to fine pointers, duration stays 100–240ms, rapid interactions use interruptible transitions, disabled/busy controls remain still, and reduced motion removes movement.

## Tasks

- [x] Auth garden: update auth-shell and scoped auth-garden.css; compare desktop/mobile still and film crops; verify heading and form legibility.
- [x] Button motion: inventory real controls, add button-motion.css and semantic attributes to shared primitives. Preserve button actions and accessible names.
- [x] Finish public-page hierarchy only where rendered review identifies a defect; avoid unrelated redesign. Retained the current tracker after rendered review.
- [x] Verify: 243 unit tests, lint, typecheck/build, docs links and whitespace; 40 public/fixture viewport checks at 320/390/768/1440; six browser regressions and 24 final public production-build checks; auth redirects and production-hidden fixtures.
- [x] Review complete diff, scan staged secrets, commit and push release branch, wait for CI, merge through existing GitHub/Vercel path, verify live deployment and record evidence in Obsidian. PR #2 merged on December 2, 2026 at 03:36:13 UTC as f79b8e4028d588e492f6c4f66a6cbdabd444c10b; Vercel deployment B12goyrP34UjP5B2ttWpiJJ5R1ve succeeded. All six live browser regressions and ten live route/health checks passed; release CSS verified.

## Review focus

- Mobile tree crop must retain blossoms and trunk without delaying access to Sign in.
- Keyboard focus stays visible and motion does not displace a focused control.
- Reduced-motion users receive no MP4 and no hover/press transforms.
- Buttons in tables, menus and forms keep their dimensions and behavior.
- Production fixture routes remain disabled; no live customer data is written during verification.
