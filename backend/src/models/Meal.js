const db = require("../config/database");
const { nowISOTimestamp } = require("../utils/dateUtils");

function rowToMeal(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    description: row.description || "",
    calories: row.calories,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    date: row.date,
    time: row.time,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * filters: { date, startDate, endDate, type, search }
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
  if (filters.type) {
    clauses.push("type = @type");
    params.type = filters.type;
  }
  if (filters.search) {
    clauses.push("(name LIKE @search OR description LIKE @search)");
    params.search = `%${filters.search}%`;
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM meals ${where} ORDER BY date DESC, time DESC`)
    .all(params);
  return rows.map(rowToMeal);
}

function findById(id) {
  const row = db.prepare("SELECT * FROM meals WHERE id = ?").get(id);
  return rowToMeal(row);
}

function create({ id, name, type, description, calories, protein, carbs, fat, date, time }) {
  const now = nowISOTimestamp();
  db.prepare(
    `INSERT INTO meals (id, name, type, description, calories, protein, carbs, fat, date, time, created_at, updated_at)
     VALUES (@id, @name, @type, @description, @calories, @protein, @carbs, @fat, @date, @time, @created_at, @updated_at)`
  ).run({
    id, name, type, description: description || "",
    calories, protein: protein || 0, carbs: carbs || 0, fat: fat || 0,
    date, time: time || null, created_at: now, updated_at: now,
  });
  return findById(id);
}

function update(id, patch) {
  const existing = db.prepare("SELECT * FROM meals WHERE id = ?").get(id);
  if (!existing) return null;
  const merged = {
    name: patch.name ?? existing.name,
    type: patch.type ?? existing.type,
    description: patch.description ?? existing.description,
    calories: patch.calories ?? existing.calories,
    protein: patch.protein ?? existing.protein,
    carbs: patch.carbs ?? existing.carbs,
    fat: patch.fat ?? existing.fat,
    date: patch.date ?? existing.date,
    time: patch.time ?? existing.time,
    updated_at: nowISOTimestamp(),
  };
  db.prepare(
    `UPDATE meals SET name=@name, type=@type, description=@description, calories=@calories,
     protein=@protein, carbs=@carbs, fat=@fat, date=@date, time=@time, updated_at=@updated_at WHERE id=@id`
  ).run({ ...merged, id });
  return findById(id);
}

function remove(id) {
  const info = db.prepare("DELETE FROM meals WHERE id = ?").run(id);
  return info.changes > 0;
}

module.exports = { findAll, findById, create, update, remove };
