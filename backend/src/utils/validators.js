const ApiError = require("./ApiError");
const { isValidISODate, isValidTime } = require("./dateUtils");

const EXPENSE_CATEGORIES = [
  "food", "travel", "shopping", "bills", "entertainment",
  "education", "health", "groceries", "subscriptions", "other",
];
const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snacks"];

function validateExpensePayload(body, { partial = false } = {}) {
  const errors = {};

  if (!partial || body.title !== undefined) {
    if (!body.title || !String(body.title).trim()) errors.title = "Title is required.";
  }
  if (!partial || body.amount !== undefined) {
    const amt = Number(body.amount);
    if (Number.isNaN(amt) || amt <= 0) errors.amount = "Amount must be greater than zero.";
  }
  if (!partial || body.category !== undefined) {
    if (!EXPENSE_CATEGORIES.includes(body.category)) errors.category = `Category must be one of: ${EXPENSE_CATEGORIES.join(", ")}.`;
  }
  if (!partial || body.date !== undefined) {
    if (!isValidISODate(body.date)) errors.date = "Date must be a valid YYYY-MM-DD date.";
  }
  if (body.time !== undefined && !isValidTime(body.time)) {
    errors.time = "Time must be in HH:MM 24-hour format.";
  }

  if (Object.keys(errors).length > 0) {
    throw ApiError.badRequest("Invalid expense data.", errors);
  }
}

function validateMealPayload(body, { partial = false } = {}) {
  const errors = {};

  if (!partial || body.name !== undefined) {
    if (!body.name || !String(body.name).trim()) errors.name = "Meal name is required.";
  }
  if (!partial || body.type !== undefined) {
    if (!MEAL_TYPES.includes(body.type)) errors.type = `Meal type must be one of: ${MEAL_TYPES.join(", ")}.`;
  }
  if (!partial || body.calories !== undefined) {
    const cal = Number(body.calories);
    if (Number.isNaN(cal) || cal < 0) errors.calories = "Calories cannot be negative.";
  }
  for (const field of ["protein", "carbs", "fat"]) {
    if (body[field] !== undefined) {
      const val = Number(body[field]);
      if (Number.isNaN(val) || val < 0) errors[field] = `${field} cannot be negative.`;
    }
  }
  if (!partial || body.date !== undefined) {
    if (!isValidISODate(body.date)) errors.date = "Date must be a valid YYYY-MM-DD date.";
  }
  if (body.time !== undefined && !isValidTime(body.time)) {
    errors.time = "Time must be in HH:MM 24-hour format.";
  }

  if (Object.keys(errors).length > 0) {
    throw ApiError.badRequest("Invalid meal data.", errors);
  }
}

function validateBudgetPayload(body) {
  const errors = {};
  for (const field of ["daily", "weekly", "monthly"]) {
    if (body[field] !== undefined) {
      const val = Number(body[field]);
      if (Number.isNaN(val) || val < 0) errors[field] = `${field} budget cannot be negative.`;
    }
  }
  if (Object.keys(errors).length > 0) throw ApiError.badRequest("Invalid budget data.", errors);
}

function validateGoalPayload(body) {
  const errors = {};
  for (const field of ["calories", "protein", "carbs", "fat"]) {
    if (body[field] !== undefined) {
      const val = Number(body[field]);
      if (Number.isNaN(val) || val < 0) errors[field] = `${field} goal cannot be negative.`;
    }
  }
  if (Object.keys(errors).length > 0) throw ApiError.badRequest("Invalid nutrition goal data.", errors);
}

function validateSettingsPayload(body) {
  const errors = {};
  if (body.theme !== undefined && !["light", "dark"].includes(body.theme)) {
    errors.theme = "Theme must be 'light' or 'dark'.";
  }
  if (body.currency !== undefined && !String(body.currency).trim()) {
    errors.currency = "Currency cannot be empty.";
  }
  if (Object.keys(errors).length > 0) throw ApiError.badRequest("Invalid settings data.", errors);
}

module.exports = {
  EXPENSE_CATEGORIES,
  MEAL_TYPES,
  validateExpensePayload,
  validateMealPayload,
  validateBudgetPayload,
  validateGoalPayload,
  validateSettingsPayload,
};
