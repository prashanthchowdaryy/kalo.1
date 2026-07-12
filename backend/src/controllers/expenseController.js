const { v4: uuid } = require("uuid");
const Expense = require("../models/Expense");
const ApiError = require("../utils/ApiError");
const { validateExpensePayload } = require("../utils/validators");

const list = (req, res) => {
  const { date, startDate, endDate, category, search } = req.query;
  const expenses = Expense.findAll({ date, startDate, endDate, category, search });
  res.json({ data: expenses });
};

const getOne = (req, res) => {
  const expense = Expense.findById(req.params.id);
  if (!expense) throw ApiError.notFound("Expense not found.");
  res.json({ data: expense });
};

const create = (req, res) => {
  validateExpensePayload(req.body);
  const { title, amount, category, date, time, note } = req.body;
  const expense = Expense.create({
    id: uuid(),
    title: String(title).trim(),
    amount: Number(amount),
    category,
    date,
    time: time || null,
    note: note ? String(note).trim() : "",
  });
  res.status(201).json({ data: expense });
};

const update = (req, res) => {
  validateExpensePayload(req.body, { partial: true });
  const patch = { ...req.body };
  if (patch.amount !== undefined) patch.amount = Number(patch.amount);
  if (patch.title !== undefined) patch.title = String(patch.title).trim();
  if (patch.note !== undefined) patch.note = String(patch.note).trim();
  const expense = Expense.update(req.params.id, patch);
  if (!expense) throw ApiError.notFound("Expense not found.");
  res.json({ data: expense });
};

const remove = (req, res) => {
  const ok = Expense.remove(req.params.id);
  if (!ok) throw ApiError.notFound("Expense not found.");
  res.status(204).send();
};

module.exports = { list, getOne, create, update, remove };
