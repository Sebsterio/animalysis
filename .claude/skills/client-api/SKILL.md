---
name: client-api
description: Map of every backend call the client makes (endpoint, caller, request, response). Use when decoupling the client from the server or building the demo-mode local-storage replacement, instead of reading the operations files.
---

All in `client/src/redux/`, via `axios`. POST unless noted; bodies are JSON strings. Auth header `x-auth-token` (`utils/ajax.js`).
Sync endpoints: **status 201 = up to date, body ignored**; 200 = use body. `-` = body not read by the operation.
"whole" = `res.data` goes to the reducer as is: check the matching `*-reducer.js` for fields.

| Endpoint under `/api` | Operation | Request | Response read |
|---|---|---|---|
| **user/user-operations.js** | | | |
| /user/sign-up | signUp | formData | whole |
| /user/sign-in | signIn | {email,password} | whole; type, profile, clinic |
| /user | syncData | {dateModified} | 201, or as sign-in |
| /user/send-code | sendCode | formData | - |
| /user/reset-pw | resetPassword | formData | - |
| /user/update | updateUser | formData | whole |
| GET /user/:id | fetchUserById | | `res` returned to Profile page |
| /user/delete | closeAccount | formData | - |
| **pets/pets-operations.js** | | | |
| /pet/create | addPet | {...formData,clinicId} | {id,dateCreated} |
| /pet/update | modifyPet | {id,formData} | {dateUpdated} |
| /pet/sync | syncPets | {pets} | 201, or {pets} or {diffs:[{isNew,data}]} |
| DELETE /pet/:id | deletePet | | {dateModified} |
| /report/add | addReportToPet | report | - (skipped for vet or demo user) |
| /report/resend | resendReport | see source | - |
| /report/sync-all | syncReports | {petId,reports} | 201, or {diffs:[{isNew,data}]} |
| /report/update | modifyReport | {id,update} | {dateUpdated} |
| **clinic/clinic-operations.js** | | | |
| /clinic/search | fetchClinics | query | res.data (array) |
| /clinic | fetchOrganisation | {clinicId} | whole; `res` returned |
| /clinic/update | updateOrganisation | {...formData,clinicId} | whole |
| /clinic/create | createOrganisation | see source | whole; id |
| /clinic/delete | deleteOrganisation | see source | - |
| **survey-data/survey-data-operations.js** | | | |
| /survey/publish | publishSurvey | {surveyData,datePublished,clinicId} | whole |
| /survey/ | syncSurvey | {datePublished,clinicId} | 201, or whole |

Other network: `components/FileInput.jsx` uploads to Cloudinary with `fetch` (data URL in static demo); `styles/_fonts.scss` loads Google Fonts.

Static demo builds (the default) answer all of these in `client/src/staticDemo/adapter.js`; add new endpoints there too.

Entry points: `App` calls `syncData` on mount (no-op unless signed in). `pages/Demo` signs out on mount; its buttons sign in as `pet-owner@animalysis.com` or `vet@animalysis.com`, which hits `/user/sign-in` and the syncs after it.
Existing demo pieces: `pets/demoPet.js`, `addDemoPet`, user `demo` flag (`?write` toggles it), `demoOnly` routes. redux-persist saves the store to local storage (`root-reducer.js`), except `error` and `reportsHistory`.
