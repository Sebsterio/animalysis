---
name: client-check
description: Verify the client builds or the dev server starts, with minimal output. Use instead of running npm run client-build / npm run client directly.
---

Run from the repo root:

- `node .claude/skills/client-check/check.mjs`: production build
- `node .claude/skills/client-check/check.mjs ci`: build with `CI=true` (Netlify default; lint warnings fail)
- `node .claude/skills/client-check/check.mjs dev`: start the dev server on port 3987, wait for compile, stop it

Prints PASS/FAIL, the first error (max 40 lines) and the log path. Grep the log only if that is not enough.
Needs `client/node_modules`; if missing, run `npm run client-install` first (took about 6 min; use a 10 min timeout).
A failed build leaves `client/build` incomplete. Only compile status is checked, not rendering.
