const db = require("../config/database");
const { nowISOTimestamp } = require("../utils/dateUtils");

function rowToBudget(row) {
  if (!row) return null;
  return { daily: row.daily, weekly: row.weekly, monthly: row.monthly, updatedAt: row.updated_at };
}

function get() {
  const row = db.prepare("SELECT * FROM budgets WHERE id = 1").get();
  return rowToBudget(row);
}

function update(patch) {
  const existing = db.prepare("SELECT * FROM budgets WHERE id = 1").get();
  const merged = {
    daily: patch.daily ?? existing.daily,
    weekly: patch.weekly ?? existing.weekly,
    monthly: patch.monthly ?? existing.monthly,
    updated_at: nowISOTimestamp(),
  };
  db.prepare(
    `UPDATE budgets SET daily=@daily, weekly=@weekly, monthly=@monthly, updated_at=@updated_at WHERE id=1`
  ).run(merged);
  return get();
}

module.exports = { get, update };
