# Sakura atelier review notes

This is a local design proposal for the user to approve visually. It is isolated from main in C:/Users/nekoc/patchwork-sakura-preview, branch design/sakura-atelier-20261130, based on bdfcb67. Baseline is on port 3100; candidate is on port 3101. No commit, push or deployment is part of this task.

## Design rationale

Direction: The page is the object, seed 85061558. The existing Patchwork claim check is the anchor of a full garden frame. Brand colours, Instrument Sans, IBM Plex Mono for codes, original Sakura film/still, logo, pointer light and actual device stage are reused. No outside imagery, invented testimonials, or business claims were added.

The hero puts headline and tracking form on one lilac receipt; the three repair phases share one interactive device stage. A native disclosure FAQ answers practical tracking questions. The staff form carries the matching counterfoil. The workspace groups shop totals, improves queue readability and selection, and keeps the real device as the focal point.

## Visual critique

ROUND 1
Seen in one second: a luminous sakura tree and a large customer receipt.
Idea (one sentence): Patchwork’s customer receipt and staff counterfoil organize the garden and the repair bench as one place.
Live thing: the working tracking form and keyboard-selectable illustrated repair phases.
Layout words by section: hero=receipt beside garden / journey=tabbed device view / questions=reading and disclosures / footer=garden and return address.
Scores: design 7.7 · usability 8.3 · creativity 7.5 · content 8.0 → overall 7.9 (subjective internal critique, not an independent award score).
Caps applied: the generic taste inspector’s image-count and decoration rules are not a claim of conformance here; this review keeps the established brand and product imagery.
Top three problems and fixes:
1. Phone footer/help type was too small in the first capture; raised it to 13px.
2. Workspace header accessible names omitted visible content; derive names from their actual content, retaining useful screen-reader action text.
3. The final build requires its own fresh listener; stop only the candidate PID before rebuilding and restart it after the build to prevent stale chunks.

## Verification and tool limitations

Before source changes, 239 unit tests passed. Updated existing summary-label assertions for Open repairs and Revenue MTD. Updated profile assertions for its descriptive accessible name. Existing auth, data and preview gates remain.

Browser verification exercises 15 routes at 320/390/768/1440 (60 checks), garden pause/resume, reduced-motion no-MP4 requests, arrow/Home/End journey navigation, FAQ disclosure, unavailable-records error, phone queue selection, five sidebar section transitions and protected-route sign-in redirects. The local database is unavailable, so staff-data writes and successful live tracking were not exercised. Matched/not-found tracking behavior remains covered by existing unit tests; staff preview uses clearly labeled fixtures.

The generic taste inspector measured no horizontal overflow, two lines or fewer for large headings, and loaded brand fonts. Its remaining style findings reflect the receipt heading/perforation, original ambient gradients, and fewer than four raster images. It also mistakes the transparent pointer canvas above content for covered text; rendered screenshots show the text. These are documented design choices/measurement limits, not a claim that the strict house-style gate passed.

Design QA keyboard snapshots flag inactive tabs as unreachable using Tab alone. That is the intended WAI-ARIA roving-tabindex pattern; actual arrow/Home/End checks pass. The two precise waivers cite that pattern. Its contrast collector marks inherited root gradients unverified even on opaque receipt surfaces; the small receipt text pair #60546e on #e6dff3 measures 5.42:1. Browser axe checks provide additional rendered evidence.

The regex accessibility scanner treats reusable TSX components as whole pages, flags a silent decorative video as needing captions, and flags role=alert without redundant aria-live. Those source findings were reviewed against the complete page semantics. It does not establish conformance. Final browser results are recorded in shots/sakura-atelier/axe.json and verification.json. The final axe run checked tracker, sign-in and workspace at all four widths: 12 checks, zero violations. The final build and lint passed, as did all 239 unit tests, 16 documentation link checks, and git diff --check. Final screenshots show no document overflow or browser exceptions.

The independent source reviewer found no actionable defect. A suspected 320px currency clipping issue was disproved by the original render. Discard transient captures made while the old Next listener held stale assets; the final screenshots must be from the restarted candidate.
