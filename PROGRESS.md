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



