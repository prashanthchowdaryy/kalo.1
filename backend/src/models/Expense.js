const db = require("../config/database");
const { nowISOTimestamp } = require("../utils/dateUtils");

function rowToExpense(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    amount: row.amount,
    category: row.category,
    date: row.date,
    time: row.time,
    note: row.note || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Find expenses matching optional filters.
 * filters: { date, startDate, endDate, category, search }
 */
function findAll(filters = {}) {
  const clauses = [];
  const params = {};

  if (filters.date) {
    clauses.push("date = @date");
    params.date = filters.date;
  }
  if (filters.startDate) {
    clauses.push("date >= @startDate");
    params.startDate = filters.startDate;
  }
  if (filters.endDate) {
    clauses.push("date <= @endDate");
    params.endDate = filters.endDate;
  }
  if (filters.category) {
    clauses.push("category = @category");
    params.category = filters.category;
  }
  if (filters.search) {
    clauses.push("(title LIKE @search OR note LIKE @search)");
    params.search = `%${filters.search}%`;
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM expenses ${where} ORDER BY date DESC, time DESC`)
    .all(params);
  return rows.map(rowToExpense);
}

function findById(id) {
  const row = db.prepare("SELECT * FROM expenses WHERE id = ?").get(id);
  return rowToExpense(row);
}

function create({ id, title, amount, category, date, time, note }) {
  const now = nowISOTimestamp();
  db.prepare(
    `INSERT INTO expenses (id, title, amount, category, date, time, note, created_at, updated_at)
     VALUES (@id, @title, @amount, @category, @date, @time, @note, @created_at, @updated_at)`
  ).run({ id, title, amount, category, date, time: time || null, note: note || "", created_at: now, updated_at: now });
  return findById(id);
}

function update(id, patch) {
  const existing = db.prepare("SELECT * FROM expenses WHERE id = ?").get(id);
  if (!existing) return null;
  const merged = {
    title: patch.title ?? existing.title,
    amount: patch.amount ?? existing.amount,
    category: patch.category ?? existing.category,
    date: patch.date ?? existing.date,
    time: patch.time ?? existing.time,
    note: patch.note ?? existing.note,
    updated_at: nowISOTimestamp(),
  };
  db.prepare(
    `UPDATE expenses SET title=@title, amount=@amount, category=@category, date=@date, time=@time, note=@note, updated_at=@updated_at WHERE id=@id`
  ).run({ ...merged, id });
  return findById(id);
}

function remove(id) {
  const info = db.prepare("DELETE FROM expenses WHERE id = ?").run(id);
  return info.changes > 0;
}

module.exports = { findAll, findById, create, update, remove };
