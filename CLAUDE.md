Goal: static Netlify deploy of the client in demo mode. No backend ever runs.

- Demo route: /demo.
- Never run nvm.
- Client and server are separate packages. Never modify or install /server.
- Avoid modifying production lines. Extend intead of removing. Server should be decoupled from client (and in demo mode, replaced with local storage populated from static data)
- Smallest change that works. No refactors, no migrations unless the build can't pass otherwise.
- Replies: ≤5 lines, no explanations unless asked.

## State (2026-12)

- Builds on Node 26: react-scripts 5 (webpack 5), `sass`.
- Static demo: `REACT_APP_STATIC_DEMO=true` at build time (set in `netlify.toml`) swaps the axios adapter for `client/src/staticDemo` (localStorage db; bump `SEED_VERSION` when changing seed data). Verified in a browser locally, not yet deployed.
- Verify with the `client-check` skill, not raw npm output. Backend call map: `client-api` skill; update it when calls change.
- Keep redux 4.x (v5 `exports` may break `redux/...` imports from `src/redux`), React 16, MUI 4, sass 1.x.
- `components/index.js` uses star exports: duplicate export names fail the build.
- Netlify sets `CI=true`: 3 existing lint warnings would fail the build there; `netlify.toml` clears it.
- react-scripts 5 generates no service worker here, so offline caching is gone.
