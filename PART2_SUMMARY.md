# KALO — Part 2 Technical Summary

## Backend technology
- Node.js + Express (REST API)
- Layered structure: `routes → controllers → services/models → database`
- `express-rate-limit` (300 req/min per IP on `/api`), `cors` (origin allow-list via env)

## Database technology
- SQLite via Node's **built-in `node:sqlite` module** (Node 22.5+), not `better-sqlite3`.
  This was a deliberate substitution for the "preferred stack": it gives the same
  synchronous, prepared-statement API but requires no native compilation step
  (no node-gyp/prebuilt binaries), so `npm install` works anywhere Node 22+ runs.
  File lives at `backend/data/kalo.db`, created + migrated automatically on first start.

## Database schema
- `expenses(id, title, amount, category, date, time, note, created_at, updated_at)`
- `meals(id, name, type, description, calories, protein, carbs, fat, date, time, created_at, updated_at)`
- `budgets` — singleton row (`id=1`): `daily, weekly, monthly, updated_at`
- `nutrition_goals` — singleton row (`id=1`): `calories, protein, carbs, fat, updated_at`
- `settings` — singleton row (`id=1`): `theme, currency, updated_at` (currency lives only here, not duplicated in `budgets`)
- Indexes on `expenses(date)`, `expenses(category)`, `meals(date)`, `meals(type)`
- CHECK constraints enforce amount > 0, calories/macros ≥ 0, budgets ≥ 0 at the DB layer as a second line of defense behind request validation.

## API endpoints created
All under `/api`, JSON in/out, errors as `{ error: { message, details? } }`.

| Resource | Endpoints |
|---|---|
| Expenses | `GET /expenses` (filters: `date`, `startDate`, `endDate`, `category`, `search`), `GET /expenses/:id`, `POST /expenses`, `PUT /expenses/:id`, `DELETE /expenses/:id` |
| Meals | `GET /meals` (filters: `date`, `startDate`, `endDate`, `type`, `search`), `GET /meals/:id`, `POST /meals`, `PUT /meals/:id`, `DELETE /meals/:id` |
| Budgets | `GET /budgets`, `PUT /budgets` |
| Nutrition goals | `GET /nutrition-goals`, `PUT /nutrition-goals` |
| Settings | `GET /settings`, `PUT /settings` |
| Analytics | `GET /analytics/daily?date=`, `GET /analytics/weekly?date=`, `GET /analytics/monthly?month=` (all computed live from `expenses`/`meals`, nothing pre-aggregated in the DB) |
| Health | `GET /health` |

## Frontend files modified
- `frontend/src/App.jsx` (originally `KaloApp.jsx`):
  - Removed `generateMockData()` and its supporting tables (`EXPENSE_TITLES`, `AMOUNT_RANGE`, `MEAL_LIB`, etc.) — no other UI code touched.
  - `AppProvider` now fetches expenses/meals/settings/goals/budgets from the backend on mount (`loading` state exposed via context) instead of seeding local state.
  - `addExpense/updateExpense/deleteExpense` and the meal equivalents are now async, call the API, and update state from the server's response (deletes are optimistic with rollback + error toast on failure).
  - `updateSettings(patch)` now routes to `/settings`, `/nutrition-goals`, and/or `/budgets` depending on which keys are in the patch, applied optimistically with rollback on error.
  - `Shell`'s loading spinner now reflects the real fetch instead of a fake `setTimeout`.
  - Toasts gained a `type: "error"` visual variant (red) for failed API calls; everything else — every page, form, chart, and style — is unchanged.

## New files created
```
backend/
  src/{server.js, app.js}
  src/config/database.js
  src/db/{init.js, seed.js}
  src/models/{Expense,Meal,Budget,NutritionGoal,Setting}.js
  src/controllers/{expense,meal,budget,nutritionGoal,settings,analytics}Controller.js
  src/routes/{expense,meal,budget,nutritionGoal,settings,analytics}Routes.js + index.js
  src/services/analyticsService.js
  src/middleware/errorHandler.js
  src/utils/{ApiError,asyncHandler,dateUtils,validators}.js
  package.json, .env.example, .gitignore

frontend/
  src/api/{client,expenseService,mealService,budgetService,nutritionGoalsService,settingsService,analyticsService}.js
  vite.config.js, index.html, src/main.jsx, package.json, .env.example, .gitignore
```

## Environment variables
- Backend (`backend/.env`): `PORT` (default 4000), `CORS_ORIGIN` (comma-separated allow-list, default `http://localhost:5173`), `DB_PATH` (default `./data/kalo.db`), `NODE_ENV`
- Frontend (`frontend/.env`): `VITE_API_URL` (default `http://localhost:4000/api`)

## How to run
```bash
# Backend
cd backend && npm install && cp .env.example .env && npm start   # :4000

# Frontend (second terminal)
cd frontend && npm install && cp .env.example .env && npm run dev # :5173
```
Optional dev seed data: `cd backend && npm run seed`.

## Testing performed
Ran the full CRUD + persistence + analytics loop directly against the running API (not just unit-level):
- Health check, singleton GETs for budgets/goals/settings return correct defaults on a fresh DB.
- Expense: create → list (filtered by date) → get by id → update → refresh-equivalent GET confirms new value → delete → GET returns 404 → list confirms removal.
- Same create → update → delete round-trip for meals.
- Budgets, nutrition goals, and settings: PUT then GET confirms the new value persists (simulating an app refresh, since these read straight from SQLite on every request).
- Analytics: daily/weekly/monthly endpoints verified against manually-seeded expense/meal rows for a known date — totals, category breakdowns, and averages matched hand-calculated values.
- Validation: malformed expense payload (blank title, negative amount, invalid category, bad date) correctly returns `400` with per-field messages; unknown routes return `404`; unknown ids return `404`.
- CORS preflight from the Vite dev origin (`http://localhost:5173`) returns the expected `Access-Control-Allow-*` headers.
- `npx vite build` succeeds against the modified `App.jsx` with no import/reference errors.
- Full stack smoke test: backend + `vite preview` served concurrently, frontend's exact initial-load API calls (expenses/meals/settings/goals/budgets) hit and returned correctly.

Not tested here: manual, in-browser click-through of every UI page (calendar navigation, theme toggle, filter/search UI, mobile viewport) — the underlying data layer for all of these was verified via API tests, and no component code other than `AppProvider`/`Shell` was touched, but you should still click through once locally before considering this final.

## Known limitations
- No authentication (explicitly out of scope for Part 2) — anyone who can reach the API can read/write all data. Fine for local/single-user use only.
- Single-user by design: budgets/goals/settings are singleton rows (`id=1`), not scoped to a user id. The models are structured so adding a `user_id` column and a foreign key later is straightforward, but that migration hasn't been written.
- `node:sqlite` is still an experimental Node API (stable-ish, but Node itself logs an `ExperimentalWarning` on startup). It's used here specifically to avoid native-module build issues; swapping to `better-sqlite3` or Postgres later is a one-file change (`src/config/database.js` + the four model files' SQL stays nearly identical).
- Weekly analytics window is a fixed "trailing 7 days ending on `date`" (matching the frontend's existing `WeeklyAnalytics` component), not an ISO calendar week — kept consistent with Part 1's own logic rather than introducing a different convention.
- Rate limiting is IP-based and in-memory; fine for single-user/local use, would need a shared store (Redis) behind a real multi-user deployment.

## What Part 3 should implement
- Authentication (e.g. JWT-based single-user login, or multi-user accounts) — the backend's singleton-row design for settings/budgets/goals is the main thing that would need a `user_id` migration.
- The "Estimate with AI" meal entry button already stubbed in the UI (currently just shows a toast) — wiring it to an actual model for calorie/macro estimation from a text description or photo.
- Image/receipt recognition for expense entry, if desired.
- Multi-device sync conflict handling once multiple clients can write concurrently (currently last-write-wins, fine for one user on one device at a time).
