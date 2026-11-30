# Sakura atelier implementation plan

**Goal:** Implement the visual proposal in the matching design spec as a local preview for the user.
**Architecture:** Existing shared Next.js components; isolated worktree. Public tracker, auth shell and workspace reuse the same existing services and controls.
**Tech stack:** Next.js 16, React 19, Tailwind 3, existing Three.js stage.
**Spec:** ../specs/2026-11-30-sakura-atelier-design.md

## Global constraints
No new dependencies; no authentication/data changes; no commit, push or deploy. Brand colors and fonts are fixed.

## Review focus
Phone reflow, keyboard access, reduced-motion media requests, unavailable backend, and preview/auth boundaries.

## Tasks
- [x] Reshape app/track/page.tsx hero and shared site-frame.tsx footer. Keep GET form and result behavior. Use scoped CSS in app/globals.css.
- [x] Build components/landing/repair-journey.tsx from the existing three phases and DeviceStageMount. Verify keyboard tab selection and stage updates. Add native details FAQ.
- [x] Restyle components/auth/auth-shell.tsx with the matching staff counterfoil; keep children and ShiftBoard.
- [x] Improve workspace-shell.tsx, mission-control.tsx and ui.tsx using existing Tailwind tokens; preserve all behavior.
- [x] Build and serve on 3101, compare baseline/candidate screenshots, fix visible issues, verify interactions and all existing quality checks. Record results and review URL.
