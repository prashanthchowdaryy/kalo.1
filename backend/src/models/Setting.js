const db = require("../config/database");
const { nowISOTimestamp } = require("../utils/dateUtils");

function rowToSettings(row) {
  if (!row) return null;
  return { theme: row.theme, currency: row.currency, updatedAt: row.updated_at };
}

function get() {
  const row = db.prepare("SELECT * FROM settings WHERE id = 1").get();
  return rowToSettings(row);
}

function update(patch) {
  const existing = db.prepare("SELECT * FROM settings WHERE id = 1").get();
  const merged = {
    theme: patch.theme ?? existing.theme,
    currency: patch.currency ?? existing.currency,
    updated_at: nowISOTimestamp(),
  };
  db.prepare(`UPDATE settings SET theme=@theme, currency=@currency, updated_at=@updated_at WHERE id=1`).run(merged);
  return get();
}

module.exports = { get, update };
