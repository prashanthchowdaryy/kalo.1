const ApiError = require("../utils/ApiError");
const { isValidISODate } = require("../utils/dateUtils");
const analyticsService = require("../services/analyticsService");

const daily = (req, res) => {
  const { date } = req.query;
  if (date && !isValidISODate(date)) throw ApiError.badRequest("date must be YYYY-MM-DD.");
  res.json({ data: analyticsService.dailySummary(date) });
};

const weekly = (req, res) => {
  const { date } = req.query;
  if (date && !isValidISODate(date)) throw ApiError.badRequest("date must be YYYY-MM-DD.");
  res.json({ data: analyticsService.weeklySummary(date) });
};

const monthly = (req, res) => {
  const { month } = req.query;
  if (month && !/^\d{4}-\d{2}$/.test(month)) throw ApiError.badRequest("month must be YYYY-MM.");
  res.json({ data: analyticsService.monthlySummary(month) });
};

module.exports = { daily, weekly, monthly };
