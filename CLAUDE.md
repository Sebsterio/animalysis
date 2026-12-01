Goal: static Netlify deploy of the client in demo mode. No backend ever runs.

- Demo route: /demo.
- Never run nvm.
- Client and server are separate packages. Never modify or install /server.
- Avoid modifying production lines. Extend intead of removing. Server should be decoupled from client (and in demo mode, replaced with local storage populated from static data)
- Smallest change that works. No refactors, no migrations unless the build can't pass otherwise.
- Replies: ≤5 lines, no explanations unless asked.
