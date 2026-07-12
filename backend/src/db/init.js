const db = require("../config/database");
const { nowISOTimestamp } = require("../utils/dateUtils");

/**
 * Idempotent schema initialization. Safe to run on every server start —
 * uses CREATE TABLE IF NOT EXISTS and only inserts default singleton rows
 * (settings/budgets/nutrition_goals) if they don't already exist.
 *
 * No fake expenses/meals are ever inserted here — see db/seed.js for that,
 * which is a separate, explicitly-invoked, dev-only script.
 */
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      amount      REAL NOT NULL CHECK (amount > 0),
      category    TEXT NOT NULL,
      date        TEXT NOT NULL,
      time        TEXT,
      note        TEXT DEFAULT '',
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
    CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

    CREATE TABLE IF NOT EXISTS meals (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      type        TEXT NOT NULL,
      description TEXT DEFAULT '',
      calories    INTEGER NOT NULL CHECK (calories >= 0),
      protein     INTEGER NOT NULL DEFAULT 0 CHECK (protein >= 0),
      carbs       INTEGER NOT NULL DEFAULT 0 CHECK (carbs >= 0),
      fat         INTEGER NOT NULL DEFAULT 0 CHECK (fat >= 0),
      date        TEXT NOT NULL,
      time        TEXT,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_meals_date ON meals(date);
    CREATE INDEX IF NOT EXISTS idx_meals_type ON meals(type);

    -- Singleton row (id always = 1): daily/weekly/monthly budgets
    CREATE TABLE IF NOT EXISTS budgets (
      id          INTEGER PRIMARY KEY CHECK (id = 1),
      daily       REAL NOT NULL DEFAULT 0 CHECK (daily >= 0),
      weekly      REAL NOT NULL DEFAULT 0 CHECK (weekly >= 0),
      monthly     REAL NOT NULL DEFAULT 0 CHECK (monthly >= 0),
      updated_at  TEXT NOT NULL
    );

    -- Singleton row (id always = 1): daily nutrition goals
    CREATE TABLE IF NOT EXISTS nutrition_goals (
      id          INTEGER PRIMARY KEY CHECK (id = 1),
      calories    INTEGER NOT NULL DEFAULT 0 CHECK (calories >= 0),
      protein     INTEGER NOT NULL DEFAULT 0 CHECK (protein >= 0),
      carbs       INTEGER NOT NULL DEFAULT 0 CHECK (carbs >= 0),
      fat         INTEGER NOT NULL DEFAULT 0 CHECK (fat >= 0),
      updated_at  TEXT NOT NULL
    );

    -- Singleton row (id always = 1): app-level preferences.
    -- Currency lives here only (not duplicated in budgets).
    CREATE TABLE IF NOT EXISTS settings (
      id          INTEGER PRIMARY KEY CHECK (id = 1),
      theme       TEXT NOT NULL DEFAULT 'light',
      currency    TEXT NOT NULL DEFAULT 'INR',
      updated_at  TEXT NOT NULL
    );
  `);

  const now = nowISOTimestamp();

  db.prepare(
    `INSERT OR IGNORE INTO budgets (id, daily, weekly, monthly, updated_at) VALUES (1, 800, 5200, 21000, ?)`
  ).run(now);

  db.prepare(
    `INSERT OR IGNORE INTO nutrition_goals (id, calories, protein, carbs, fat, updated_at) VALUES (1, 2200, 140, 250, 70, ?)`
  ).run(now);

  db.prepare(
    `INSERT OR IGNORE INTO settings (id, theme, currency, updated_at) VALUES (1, 'light', 'INR', ?)`
  ).run(now);
}

module.exports = initDatabase;
