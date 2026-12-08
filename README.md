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



