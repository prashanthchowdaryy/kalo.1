/**
 * OPTIONAL, DEV-ONLY seed script.
 * Never invoked automatically by the server — run manually with:
 *   npm run seed
 *
 * Populates the last 30 days with sample expenses/meals so the UI has
 * something to look at in a fresh dev environment. Safe to run multiple
 * times (each run adds new rows with new ids); wipe data/kalo.db to reset.
 */
require("dotenv").config();
const { v4: uuid } = require("uuid");
const db = require("../config/database");
const initDatabase = require("./init");
const { toISODate, nowISOTimestamp } = require("../utils/dateUtils");

initDatabase();

const EXPENSE_TITLES = {
  food: ["Lunch at cafe", "Chai and snacks", "Dinner order", "Street food", "Bakery run"],
  travel: ["Cab ride", "Metro recharge", "Fuel top-up", "Auto fare"],
  shopping: ["Clothing", "Home decor", "Footwear"],
  bills: ["Electricity bill", "Mobile recharge", "Internet bill"],
  entertainment: ["Movie tickets", "Streaming rental"],
  education: ["Online course", "Book purchase"],
  health: ["Pharmacy", "Doctor visit"],
  groceries: ["Weekly groceries", "Vegetables and fruits"],
  subscriptions: ["Music subscription", "Cloud storage"],
  other: ["Miscellaneous", "Household item"],
};
const AMOUNT_RANGE = {
  food: [120, 420], travel: [40, 320], shopping: [250, 1800], bills: [350, 2200],
  entertainment: [180, 700], education: [200, 2200], health: [150, 1400],
  groceries: [300, 1400], subscriptions: [149, 999], other: [60, 500],
};
const MEAL_LIB = {
  breakfast: [{ name: "Poha with sprouts", cal: [280, 380], p: [8, 12], c: [45, 60], f: [7, 11] }],
  lunch: [{ name: "Dal, rice and sabzi", cal: [550, 680], p: [18, 24], c: [80, 100], f: [12, 18] }],
  dinner: [{ name: "Grilled chicken with veggies", cal: [520, 660], p: [35, 45], c: [30, 45], f: [16, 22] }],
  snacks: [{ name: "Roasted makhana", cal: [110, 180], p: [3, 5], c: [14, 20], f: [4, 7] }],
};

const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (arr) => arr[randInt(0, arr.length - 1)];
const pad = (n) => String(n).padStart(2, "0");

const insertExpense = db.prepare(`
  INSERT INTO expenses (id, title, amount, category, date, time, note, created_at, updated_at)
  VALUES (@id, @title, @amount, @category, @date, @time, @note, @created_at, @updated_at)
`);
const insertMeal = db.prepare(`
  INSERT INTO meals (id, name, type, description, calories, protein, carbs, fat, date, time, created_at, updated_at)
  VALUES (@id, @name, @type, @description, @calories, @protein, @carbs, @fat, @date, @time, @created_at, @updated_at)
`);

const now = nowISOTimestamp();
const today = new Date();

db.exec("BEGIN");
try {
  for (let i = 13; i >= 0; i--) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const iso = toISODate(day);

    const cats = Object.keys(EXPENSE_TITLES);
    for (let j = 0; j < randInt(2, 4); j++) {
      const cat = pick(cats);
      const [lo, hi] = AMOUNT_RANGE[cat];
      insertExpense.run({
        id: uuid(),
        title: pick(EXPENSE_TITLES[cat]),
        amount: Math.round(rand(lo, hi)),
        category: cat,
        date: iso,
        time: `${pad(randInt(7, 22))}:${pad(pick([0, 15, 30, 45]))}`,
        note: "",
        created_at: now,
        updated_at: now,
      });
    }
    for (const type of Object.keys(MEAL_LIB)) {
      const lib = pick(MEAL_LIB[type]);
      insertMeal.run({
        id: uuid(),
        name: lib.name,
        type,
        description: lib.name,
        calories: Math.round(rand(...lib.cal)),
        protein: Math.round(rand(...lib.p)),
        carbs: Math.round(rand(...lib.c)),
        fat: Math.round(rand(...lib.f)),
        date: iso,
        time: "12:00",
        created_at: now,
        updated_at: now,
      });
    }
  }
  db.exec("COMMIT");
} catch (err) {
  db.exec("ROLLBACK");
  throw err;
}

console.log("Seed complete: sample expenses and meals inserted for the last 14 days.");
