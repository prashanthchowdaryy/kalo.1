const { v4: uuid } = require("uuid");
const Meal = require("../models/Meal");
const ApiError = require("../utils/ApiError");
const { validateMealPayload } = require("../utils/validators");

const list = (req, res) => {
  const { date, startDate, endDate, type, search } = req.query;
  const meals = Meal.findAll({ date, startDate, endDate, type, search });
  res.json({ data: meals });
};

const getOne = (req, res) => {
  const meal = Meal.findById(req.params.id);
  if (!meal) throw ApiError.notFound("Meal not found.");
  res.json({ data: meal });
};

const create = (req, res) => {
  validateMealPayload(req.body);
  const { name, type, description, calories, protein, carbs, fat, date, time } = req.body;
  const meal = Meal.create({
    id: uuid(),
    name: String(name).trim(),
    type,
    description: description ? String(description).trim() : "",
    calories: Number(calories),
    protein: Number(protein || 0),
    carbs: Number(carbs || 0),
    fat: Number(fat || 0),
    date,
    time: time || null,
  });
  res.status(201).json({ data: meal });
};

const update = (req, res) => {
  validateMealPayload(req.body, { partial: true });
  const patch = { ...req.body };
  for (const f of ["calories", "protein", "carbs", "fat"]) {
    if (patch[f] !== undefined) patch[f] = Number(patch[f]);
  }
  if (patch.name !== undefined) patch.name = String(patch.name).trim();
  if (patch.description !== undefined) patch.description = String(patch.description).trim();
  const meal = Meal.update(req.params.id, patch);
  if (!meal) throw ApiError.notFound("Meal not found.");
  res.json({ data: meal });
};

const remove = (req, res) => {
  const ok = Meal.remove(req.params.id);
  if (!ok) throw ApiError.notFound("Meal not found.");
  res.status(204).send();
};

module.exports = { list, getOne, create, update, remove };
