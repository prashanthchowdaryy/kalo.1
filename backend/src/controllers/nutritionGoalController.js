const NutritionGoal = require("../models/NutritionGoal");
const { validateGoalPayload } = require("../utils/validators");

const get = (req, res) => {
  res.json({ data: NutritionGoal.get() });
};

const update = (req, res) => {
  validateGoalPayload(req.body);
  const goals = NutritionGoal.update(req.body);
  res.json({ data: goals });
};

module.exports = { get, update };
