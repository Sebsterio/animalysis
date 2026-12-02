# Animalysis

A web app that makes it easier to report a pet's health problem and analyses the report automatically. Pet owners fill in an interactive symptom survey, and the app grades how urgent the case is. The report is saved to the pet's file and sent to the clinic the owner has chosen. Each clinic can edit the survey content itself.

**[Live demo: animalysis.netlify.app](https://animalysis.netlify.app/demo)**: choose *Pet Owner Demo* or *Vet Demo*. You don't need to sign up, and your changes stay in your browser.

| Home | Survey |
| --- | --- |
| ![Pet owner home screen](docs/screenshots/home.png) | ![Symptom survey](docs/screenshots/survey.png) |
| **Report** | **Vet dashboard** |
| ![Analysed report](docs/screenshots/report.png) | ![Vet dashboard](docs/screenshots/vet-dashboard.png) |

## Features

**Pet owners**
- Add pets and keep a profile for each one, with a photo and medical details.
- Report a problem through a step-by-step survey that branches on earlier answers. The answers are graded into an alert level from 1 (green) to 4 (red).
- Look back at earlier reports for each pet in its file.
- Search for a clinic and choose which one receives the reports.

**Vets and clinics**
- A dashboard of recent reports and patients, plus a sortable list of reports with each alert level shown in its colour.
- A survey editor where a clinic writes and publishes its own questions, answers, follow-ups and alert levels.
- Clinic profile and staff roles (admin and assistant). The app also has a superuser role for managing all clinics.

| Demo login | Email | Password |
| --- | --- | --- |
| Pet owner | `pet-owner@animalysis.com` | `Animalysis` |
| Vet (clinic admin) | `vet@animalysis.com` | `Animalysis` |

The demo page signs you in with one click. Demo users can do everything apart from changing account and clinic settings. To restore the sample data, use *Reset demo data*.

## Tech stack

| | 2020 original | 2026 refresh (toolchain only) |
| --- | --- | --- |
| UI | React 16, Material-UI 4, Sass | unchanged |
| State and routing | Redux 4, redux-thunk, redux-persist, React Router 5 | unchanged |
| Build | Create React App | Vite 8 |
| Tests | Jest | Vitest + React Testing Library (unit), Playwright (end-to-end demo flows) |
| Code quality | CRA ESLint preset | ESLint 9 flat config, Prettier |
| HTTP | axios 0.x | axios 1.x, `npm audit` at 0 vulnerabilities |
| Backend | Node, Express 4, MongoDB / Mongoose 5, JWT auth, Nodemailer, Cloudinary uploads | archived, not deployed |
| Hosting | Heroku | Netlify (static, with security headers including a CSP) |

The 2026 refresh kept the runtime libraries on their 2020 major versions on purpose. Upgrading React, Redux or Material-UI would mean rewriting the app. Updating the toolchain instead made it fast to build, testable and free of known vulnerabilities, while the code still shows how it was written in 2020.

## Architecture

```
React client (Redux thunks)
        |
      axios
        |
        +-- static demo build (default) --> staticDemo adapter --> localStorage (seeded sample data)
        |
        +-- full build -------------------> Express API --> MongoDB
```

Redux calls the API through axios and nothing else. The static demo therefore swaps in a custom **axios adapter** (`client/src/staticDemo`) that answers every API call in the browser from a localStorage database. That database starts from `seed.js`, and when `SEED_VERSION` changes, the data is reset. As a result, none of the components, reducers or operations has demo-specific code paths, and the same code runs against the real backend when built with `REACT_APP_STATIC_DEMO=false`.

## Project structure

```
client/                 React app (Vite)
  src/
    pages/              route-level screens (owner, vet and superuser)
    components/         shared UI
    redux/              slices: user, pets, clinic, survey data, reports
    routes/             route tables per user type
    staticDemo/         axios adapter, localStorage db, seed data
server/                 original Express + MongoDB API (archived, unchanged)
netlify.toml            static demo deploy
```

## Running locally

You need Node 26.

```sh
npm run client-install   # install client dependencies
npm run client           # dev server, static demo by default
npm run client-build     # production build
```

Or, from `client/`, run `npm start`, `npm run build`, `npm run preview`, `npm run lint` or `npm run format`.

To run against the real backend, build or start the client with `REACT_APP_STATIC_DEMO=false`. The server must be running on port 5000 with `MONGO_URI` and `JWT_SECRET` set. The dev server proxies `/api` to it.

## Testing

From `client/`:

```sh
npm test                 # Vitest + React Testing Library
npm run test:coverage    # with coverage report
npm run test:e2e         # Playwright: pet owner and vet demo flows
```

From the root, `npm run client-test` runs the unit tests.

## Security notes

- `server/modules/email.js` contains placeholder credentials for a disposable Gmail account. I used it while prototyping in 2020. That account has since been deleted, so the credentials don't give access to anything. The file is kept, with a comment explaining this, as part of the archived server.
- The live demo has no backend and sends no user data anywhere. Everything is kept in the visitor's own browser.

## History

Built and delivered to the client in 2020, and used in production until it was discontinued in 2022. This portfolio version is a clone of the original repository, modernised in 2026 with agentic development, for presentation only.

## Credits and licence

Commissioned by Will Cadell, who holds the copyright. Designed and developed solely by Sebastian Rosloniec.

UNLICENSED (see [LICENCE.md](LICENCE.md)). The source is published to view as a portfolio piece and isn't licensed for reuse.
