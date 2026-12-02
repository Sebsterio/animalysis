---
name: demo-check
description: Test the built static demo end to end in Chrome with Playwright, with minimal output. Use after changing client behaviour instead of driving a browser by hand.
---

Build first with `client-check`, then from `client/`: `npx playwright test`

Serves the build with `vite preview` on port 4173. Needs Chrome (`PW_CHANNEL=msedge` for Edge). `BASE_URL=https://...` tests a deployed site instead. `SCREENSHOTS=1` regenerates `docs/screenshots`.
Spec: `client/e2e/demo.spec.js`. Covers both logins, reload, ESC, profile edit, survey → report, vet dashboard → seen, main vet pages, reset, and no `/api` requests, console errors or page errors. Update the steps when seed data or button texts change.
