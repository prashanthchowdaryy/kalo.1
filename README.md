# KALO — Part 2: Backend, Database & Persistence

Part 1 (the complete frontend UI you already had) is untouched in look, feel,
and behavior. Part 2 adds a real backend, a SQLite database, a REST API, and
a frontend API layer that replaces the old in-memory mock data.

## Project layout

```
kalo-app/
├── backend/     Express REST API + SQLite database
└── frontend/    The existing Vite/React UI, now talking to the backend
```

## Requirements

- Node.js **22.5+** (the backend uses Node's built-in `node:sqlite` module,
  so there is nothing to compile — no native build tools required).

## 1. Run the backend

```bash
cd backend
npm install
cp .env.example .env
npm start          # http://localhost:4000
```

The database file is created automatically at `backend/data/kalo.db` the
first time the server starts — no manual migration step needed.

Optional: populate ~2 weeks of sample data for local development only
(never run in production, never runs automatically):

```bash
npm run seed
```

## 2. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
```

Open http://localhost:5173 — the app now loads, saves, and persists all
data through the backend.

## What changed vs. Part 1

- All mock data generation was removed. Expenses, meals, budgets, nutrition
  goals, and settings are fetched from the backend on load and mutated
  through the API on every add/edit/delete.
- A new `frontend/src/api/` layer (client + one service module per resource)
  is the only place that calls `fetch`. No component talks to the network
  directly.
- The rest of the frontend — every component, page, form, and style — is
  unchanged from Part 1.

See `PART2_SUMMARY.md` for full technical details, the API reference, and
testing notes.
