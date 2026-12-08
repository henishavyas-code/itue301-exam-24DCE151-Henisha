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
