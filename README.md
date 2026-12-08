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

```bash
cd frontend
npm install
npm run dev
```
