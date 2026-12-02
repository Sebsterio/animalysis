Goal: static Netlify deploy of the client in demo mode. No backend ever runs.

- Demo route: /demo.
- Client and server are separate packages. `/server` is read-only; never install it.
- Smallest change that works. No refactors, no migrations unless the build can't pass otherwise.
- Replies: ≤5 lines, no explanations unless asked.

## State (2026-12)

- Not yet deployed. Config: `netlify.toml`. Client is built with Vite (`client/vite.config.js`; src top-level dirs are bare-import aliases).
- Static demo is on unless built with `REACT_APP_STATIC_DEMO=false` (read via `import.meta.env`): `client/src/staticDemo` is the axios adapter over localStorage. Bump `SEED_VERSION` when changing seed data.
- Demo users can write (`getIsReadOnly`), except account and clinic settings (`getIsDemo`).
- Verify with the `client-check` (build), then `demo-check` (behaviour) skills. Backend calls: `client-api` skill; update it when they change.
- `.claude/hooks/guard.mjs` blocks edits and npm in `/server`, nvm, and raw client builds and dev servers.
- Keep redux 4, React 16, MUI 4, sass 1.
- `components/index.js` uses star exports: duplicate export names fail the build.
- Shell commands naming `node_modules` or `build` paths may be denied, failing the whole command: leave them out.
