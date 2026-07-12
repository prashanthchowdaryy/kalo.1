const Budget = require("../models/Budget");
const { validateBudgetPayload } = require("../utils/validators");

const get = (req, res) => {
  res.json({ data: Budget.get() });
};

const update = (req, res) => {
  validateBudgetPayload(req.body);
  const budget = Budget.update(req.body);
  res.json({ data: budget });
};

module.exports = { get, update };
