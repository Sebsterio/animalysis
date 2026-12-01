---
name: demo-check
description: Test the built static demo end to end in a headless browser, with minimal output. Use after changing client behaviour instead of driving a browser by hand.
---

Build first with `client-check`, then from the repo root: `node .claude/skills/demo-check/check.mjs`

Needs Chrome or Edge; uses a temporary profile and a local port. Covers both logins, reload, ESC, profile edit, survey → report, vet dashboard → seen, main vet pages, reset, and no `/api` requests or page errors.
Prints PASS, or only the failed steps with the page text. Update the steps when seed data or button texts change. For visual checks use a real browser.
