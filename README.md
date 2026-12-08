# SwiftParcel — Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks (Set A)

## Project Structure

```text
SwiftParcel/
├── frontend/       # React + Vite application
├── backend/        # Node.js + Express + Mongoose server
├── README.md
├── .env.example
└── .gitignore
```

## Environment Variables

Copy `.env.example` to `.env` in the project root (or inside `backend/`) and update the values:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for the Express backend server | `5000` |
| `MONGO_URI` | MongoDB connection string used by Mongoose | `mongodb://127.0.0.1:27017/swiftparcel` |
| `JWT_SECRET` | Secret key for signing JWT tokens (used in later tasks) | `replace_with_a_strong_secret` |

> Never commit your real `.env` file.

## MongoDB Setup

1. Install MongoDB Community Server locally (or create a free MongoDB Atlas cluster).
2. Ensure the MongoDB service is running locally on port `27017` (default URI: `mongodb://127.0.0.1:27017/swiftparcel`), or paste your MongoDB Atlas connection string into `MONGO_URI` in `.env`.
3. Seed the initial 3 hubs (including one with `isOperational: false`) by running `node seed.js` inside `backend/`.

## Installation & Running

Frontend and backend dependencies are installed independently.

### Backend

```bash
cd backend
npm install
npm start
# or
node server.js
```

### Frontend

Configure `frontend/.env` if your backend runs on a custom URL (see `frontend/.env.example`, defaults to `http://localhost:5000` via `VITE_API_URL`):

```bash
cd frontend
npm install
npm run dev
```

## Task 2: Lazy Loading Bundle Evidence

Measured from `npm run build` (`vite build`) before and after switching `AgentPanel` to `React.lazy` + `Suspense`:

| Build State | Main JS Bundle (`index-*.js`) | Lazy Chunk (`AgentPanel-*.js`) |
| --- | --- | --- |
| Before `React.lazy` | `193.98 kB` (`gzip: 63.32 kB`) | — (bundled in main JS) |
| After `React.lazy` | `195.12 kB` (`gzip: 63.82 kB`) | `0.24 kB` (`gzip: 0.20 kB`) |

## Task 3: Richardson Maturity Model

This REST API reaches **Level 2 (HTTP Verbs and Status Codes)** of the Richardson Maturity Model.
It exposes distinct resource-oriented URIs under `/api/v1/` (such as `/api/v1/hubs` and `/api/v1/parcels`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) and standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without HATEOAS hypermedia links required for Level 3.

## Task 5: Caching Response Times & Scaling Analysis

### Cache Response-Time Evidence (`GET /api/v1/hubs`)

Server-side `requestLogger` response times measured across 3 cache `MISS` calls (with `PATCH /api/v1/hubs/:id` invalidation between misses) and 3 cache `HIT` calls:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `6 ms` | `1 ms` |
| Run 2 | `3 ms` | `0 ms` |
| Run 3 | `3 ms` | `1 ms` |
| **Average** | **`4.00 ms`** | **`0.67 ms`** |

Cache hits serve hub data directly from in-memory `node-cache` without querying MongoDB, reducing average server response time from `4.00 ms` to `0.67 ms`.

### Multi-Instance Scaling Analysis

Running 3 backend instances behind a load balancer breaks both in-memory `node-cache` and the in-process `EventEmitter` because each instance keeps isolated local state in its own memory. When one instance invalidates `'hubs:all'` on `PATCH /api/v1/hubs/:id`, the other two instances continue serving stale cached hubs, while pending 2-second `EventEmitter` notifications are lost if the emitting instance crashes or restarts. Replace `node-cache` with a shared distributed cache such as **Redis**, and replace `EventEmitter` with a durable message queue/broker such as **BullMQ (Redis)** or **RabbitMQ**. This follows **stateless service design**, keeping shared state and background jobs external so any API instance can handle any request identically.



