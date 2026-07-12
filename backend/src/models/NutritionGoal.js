const db = require("../config/database");
const { nowISOTimestamp } = require("../utils/dateUtils");

function rowToGoal(row) {
  if (!row) return null;
  return {
    calories: row.calories,
    protein: row.protein,
    carbs: row.carbs,
    fat: row.fat,
    updatedAt: row.updated_at,
  };
}

function get() {
  const row = db.prepare("SELECT * FROM nutrition_goals WHERE id = 1").get();
  return rowToGoal(row);
}

function update(patch) {
  const existing = db.prepare("SELECT * FROM nutrition_goals WHERE id = 1").get();
  const merged = {
    calories: patch.calories ?? existing.calories,
    protein: patch.protein ?? existing.protein,
    carbs: patch.carbs ?? existing.carbs,
    fat: patch.fat ?? existing.fat,
    updated_at: nowISOTimestamp(),
  };
  db.prepare(
    `UPDATE nutrition_goals SET calories=@calories, protein=@protein, carbs=@carbs, fat=@fat, updated_at=@updated_at WHERE id=1`
  ).run(merged);
  return get();
}

module.exports = { get, update };
