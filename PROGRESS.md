# Implementation Progress

## Phase 1: Project Initialization and Foundation (Completed)
- Initialized `frontend/` (React + Vite, JS/JSX) and `backend/` (Node.js + Express + Mongoose, CommonJS).
- Configured root `.env.example`, `.gitignore`, and `README.md`.
- Verified `npm run dev`, `node server.js` / `npm start`, and local MongoDB connectivity.
- Committed baseline setup (`1d8867c`).

## Phase 2: Frontend Architecture, Routing, State, and API Wiring (Completed)
- Installed `react-router-dom` in `frontend/`.
- Added `frontend/.env.example` and `frontend/src/config.js` using `VITE_API_URL`.
- Implemented `AuthContext` (`customer`, `token`, `role`, `login()`, `logout()`) with `useState` + `useContext`.
- Implemented `NavBar` using `react-router-dom` `Link` (no full-page reloads) and `ProtectedRoute` redirecting unauthenticated users to `/` and non-`agent` users accessing `/agent` to `/my-parcels`.
- Implemented presentational `ParcelCard` component displaying `trackingId`, `destinationCity`, `weightKg`, `serviceType`, `status` (coloured pill badge via colour-map), `charge`, conditional `EXPRESS` badge, and conditional `Cancel` button calling `onCancel(trackingId)` when `status === 'booked'`.
- Implemented `LoginPage` (`/`), `BookParcelPage` (`/book` with live render-derived estimated charge and `POST /api/v1/parcels`), `MyParcelsPage` (`/my-parcels` with `GET /api/v1/parcels/my`, loading/error/401 handling, client-side status dropdown filter, and `PATCH /api/v1/parcels/:id/cancel` state update), and lazy-loaded `AgentPanel` (`/agent` via `React.lazy` + `Suspense`).
- Verified `npm run build` before (`index-CTF3yfg7.js`: `193.98 kB`) and after (`index-_3adBNM-.js`: `195.12 kB`, separate `AgentPanel-DWMYziay.js`: `0.24 kB`) lazy loading, and recorded the measurements in `README.md`.

## Phase 3: Mongoose Schemas and Charge Formula (Completed)
- Created `backend/models/Customer.js` (`name`, `email` unique/lowercase, `password` `select: false`, `phone`, `role` enum `customer | agent | admin` defaulting to `'customer'`, `{ timestamps: true }`).
- Created `backend/models/Hub.js` (`name`, `city`, `pincode` matching `/^\d{6}$/`, `isOperational` Boolean defaulting to `true`, `{ timestamps: true }`).
- Created `backend/models/Parcel.js` (`trackingId` required/unique, `customerId` ref `Customer`, `originHubId` ref `Hub`, `destinationCity`, `weightKg` `0.1..30`, `serviceType` enum `standard | express` defaulting to `'standard'`, `charge` `min: 0`, `status` enum `booked | in-transit | out-for-delivery | delivered | cancelled` defaulting to `'booked'`, `{ timestamps: true }`, compound index `{ customerId: 1, createdAt: -1 }`).
- Added `Parcel.calculateCharge(weightKg, serviceType)` implementing `₹50 + ₹20/kg`, `×1.5` for `express`, rounded to the nearest rupee (`2 kg express = ₹135`).
- Verified all schema validations, defaults, compound index, and charge formula calculations.

## Phase 4: REST API, Middleware Pipeline, JWT Auth, and Validation (Completed)
- Installed `jsonwebtoken`, `bcrypt`, and `cors` in `backend/`.
- Implemented middleware files under `backend/middleware/`: `requestLogger.js`, `authGuard.js`, `authorize.js`, `validateParcel.js`, and `errorHandler.js` (404 handler + global error handler mapping Mongoose `ValidationError` -> `400`, duplicate key `11000` -> `409`, and `CastError` -> `400` without stack traces).
- Implemented the 8 required `/api/v1/` endpoints across `backend/routes/authRoutes.js`, `hubRoutes.js`, and `parcelRoutes.js`:
  - `POST /api/v1/auth/register` (bcrypt hash, role forced to `'customer'`, password never returned)
  - `POST /api/v1/auth/login` (JWT with `{ id, role }`, `1h` expiry)
  - `GET /api/v1/hubs` & `PATCH /api/v1/hubs/:id` (agent toggle `isOperational`)
  - `POST /api/v1/parcels` (operational hub check, server-side charge calculation, generated `SP...` trackingId)
  - `GET /api/v1/parcels/my` (filtered by `req.user.id`, sorted newest first, `.populate('originHubId', 'name city')`)
  - `PATCH /api/v1/parcels/:id/cancel` (owner-only 403 check, only when `booked`)
  - `PATCH /api/v1/parcels/:id/status` (agent-only forward-only `FLOW` transition)
- Wired middleware pipeline order in `backend/server.js` and documented Richardson Maturity Model Level 2 in `README.md`.
- Verified all 8 endpoints, JWT expiry, role/ownership guards, validation rules, error mappings, and `requestLogger` output against MongoDB.

## Phase 5+6: Full-Stack Integration, Caching, and Event-Driven Notifications (Completed)
- Installed `node-cache` in `backend/` and added `backend/seed.js` (seeded 3 initial hubs in `swiftparcel`, including one with `isOperational: false`).
- Polished `AuthContext` (`useCallback` on `login`/`logout`) and `BookParcelPage` empty-hub select state; verified frontend booking (`POST /api/v1/parcels`), parcel listing (`GET /api/v1/parcels/my`), and cancellation (`PATCH /api/v1/parcels/:id/cancel`) integration and `npm run build` (`AgentPanel-D-ptoANI.js` lazy chunk `0.24 kB`).
- Implemented `node-cache` (`stdTTL: 60`, key `'hubs:all'`) in `backend/routes/hubRoutes.js` with `X-Cache: MISS` / `HIT` headers on `GET /api/v1/hubs` and cache invalidation (`hubCache.del`) on `PATCH /api/v1/hubs/:id`; exposed `X-Cache` in CORS config in `backend/server.js`.
- Implemented custom `ParcelEventEmitter` in `backend/events/parcelEvents.js` and async 2-second SMS simulation listener in `backend/listeners/notificationListener.js` (registered once in `backend/server.js`), emitting `parcel-booked` with `{ trackingId, destinationCity, email }` from `POST /api/v1/parcels` without delaying the `201` response.
- Verified `X-Cache: MISS`/`HIT`/invalidation, non-blocking `201` response logged before `[NOTIFY] done`, listener error isolation, and documented cache timings and multi-instance scaling analysis in `README.md`.

## Phase 7: Set A Audit, Full Verification, and Evidence Collection (Completed)
- Audited all frontend components/pages, Mongoose models, middleware, and the 8 `/api/v1/` endpoints strictly against ITUE301 Set A requirements.
- Wrapped `Customer` lookup + `parcelEvents.emit('parcel-booked', ...)` inside a `try/catch` in `backend/routes/parcelRoutes.js` so notification preparation errors cannot prevent returning `201` after saving a parcel, and updated `JWT_SECRET` description in `README.md`.
- Verified full backend suite (`FULL PHASE 7 AUDIT SUITE PASSED`), `npm run build` (`dist/assets/AgentPanel-D-ptoANI.js` separate chunk `0.24 kB`), and live server + MongoDB `swiftparcel` flow (`201` booking `SP1796722291918443` `charge: 135`, `400` inactive hub error, `409` duplicate email, `X-Cache: MISS`/`HIT` + invalidation, `[POST] [/api/v1/parcels] [201] [10 ms]` logged before `[NOTIFY] done`, and persisted `Parcel` document in `swiftparcel`).
- Seeded live demo data in `swiftparcel` (3 hubs, `agent@swiftparcel.test`, `riya@swiftparcel.test`, and 3 parcels across `booked`, `in-transit`, and `cancelled` statuses) ready for browser/Postman/Compass screenshots.
- Browser UI screenshots could not be captured automatically because Chrome remote debugging was not enabled (`DevToolsActivePort` missing at `chrome://inspect/#remote-debugging`); Postman Desktop and MongoDB Compass Desktop screenshots require capturing directly in those desktop tools.

## Phase 8: Final Submission Audit (Completed)
- Audited all Phases 1-7 against ITUE301 Set A requirements: React pages/components, `AuthContext`, protected/lazy routing, 8 `/api/v1/` endpoints, 5 middleware files, Mongoose schemas/validations/compound index, `node-cache` (`X-Cache: MISS`/`HIT` + invalidation), and non-blocking `EventEmitter` 2-second notification listener.
- Verified `.env.example` and `.gitignore` (`.env`, `node_modules/`, and `dist/` remain untracked), and updated `README.md` After-lazy bundle size row (`195.19 kB` / `0.24 kB`) to match the latest `npm run build` output (`1.19s`).
- Verified `FULL PHASE 7 AUDIT SUITE PASSED` and live `swiftparcel` DB state (`{ hubs: 3, customers: 2, parcels: 4 }`).
- Checked GitHub sync: remote `origin` (`https://github.com/henishavyas-code/itue301-exam-24DCE151-Henisha.git`) is currently at `1af60d8`; local `main` is ahead and must be pushed (`git push origin main`) before final submission.
- Remaining screenshot/report items for `[RollNo]_SetA_Report.pdf` (not yet captured as image files):
  1. Chrome screenshot of `MyParcelsPage` showing `ParcelCard` status badges and client-side filter.
  2. Chrome DevTools Network tab (Slow 3G) screenshot showing `AgentPanel-*.js` downloads only when `/agent` is opened (plus terminal/build output screenshot showing separate `AgentPanel` chunk).
  3. Postman screenshot of `POST /api/v1/parcels` returning `201`.
  4. Postman screenshot of a `400` or `409` Task 4 error response.
  5. Postman screenshot showing `X-Cache: MISS` then `HIT` headers on `GET /api/v1/hubs`.
  6. Terminal screenshot showing `[POST] [/api/v1/parcels] [201]` logged before `[NOTIFY] done`.
  7. MongoDB Compass/Atlas screenshot showing a saved `Parcel` document in `swiftparcel`.






