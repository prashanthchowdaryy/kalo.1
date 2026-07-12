const Expense = require("../models/Expense");
const Meal = require("../models/Meal");
const Budget = require("../models/Budget");
const NutritionGoal = require("../models/NutritionGoal");
const { addDaysISO, startOfMonthISO, daysInMonthISO, todayISO } = require("../utils/dateUtils");

const round = (n) => Math.round(n * 100) / 100;
const sum = (arr, fn) => arr.reduce((s, x) => s + fn(x), 0);

function dailySummary(date) {
  const iso = date || todayISO();
  const expenses = Expense.findAll({ date: iso });
  const meals = Meal.findAll({ date: iso });

  const byCategory = {};
  for (const e of expenses) byCategory[e.category] = round((byCategory[e.category] || 0) + e.amount);

  return {
    date: iso,
    totalSpending: round(sum(expenses, (e) => e.amount)),
    spendingByCategory: byCategory,
    numberOfExpenses: expenses.length,
    totalCalories: sum(meals, (m) => m.calories),
    totalProtein: sum(meals, (m) => m.protein),
    totalCarbs: sum(meals, (m) => m.carbs),
    totalFat: sum(meals, (m) => m.fat),
    numberOfMeals: meals.length,
  };
}

function weeklySummary(endDate) {
  const end = endDate || todayISO();
  const start = addDaysISO(end, -6);
  const expenses = Expense.findAll({ startDate: start, endDate: end });
  const meals = Meal.findAll({ startDate: start, endDate: end });

  const days = Array.from({ length: 7 }, (_, i) => addDaysISO(start, i));
  const perDay = days.map((iso) => {
    const dayExp = expenses.filter((e) => e.date === iso);
    const dayMeals = meals.filter((m) => m.date === iso);
    return {
      date: iso,
      spend: round(sum(dayExp, (e) => e.amount)),
      calories: sum(dayMeals, (m) => m.calories),
      protein: sum(dayMeals, (m) => m.protein),
    };
  });

  const totalSpend = round(sum(perDay, (d) => d.spend));
  const totalCalories = sum(perDay, (d) => d.calories);
  const highestDay = perDay.reduce((a, b) => (b.spend > a.spend ? b : a), perDay[0]);

  const byCategory = {};
  for (const e of expenses) byCategory[e.category] = round((byCategory[e.category] || 0) + e.amount);
  const highestCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  return {
    startDate: start,
    endDate: end,
    totalWeeklyExpenditure: totalSpend,
    averageDailySpending: round(totalSpend / 7),
    highestSpendingDay: highestDay.date,
    highestSpendingCategory: highestCategory,
    totalCalories,
    averageDailyCalories: Math.round(totalCalories / 7),
    averageDailyProtein: Math.round(sum(perDay, (d) => d.protein) / 7),
    spendingTrend: perDay.map((d) => ({ date: d.date, amount: d.spend })),
    calorieTrend: perDay.map((d) => ({ date: d.date, calories: d.calories })),
  };
}

function monthlySummary(month) {
  // month: "YYYY-MM"; defaults to current month
  const anchor = month ? `${month}-01` : startOfMonthISO(todayISO());
  const monthStart = startOfMonthISO(anchor);
  const totalDays = daysInMonthISO(monthStart);
  const today = todayISO();
  const isCurrentMonth = monthStart === startOfMonthISO(today);
  const daysElapsed = isCurrentMonth ? new Date().getDate() : totalDays;
  const monthEnd = addDaysISO(monthStart, daysElapsed - 1);

  const expenses = Expense.findAll({ startDate: monthStart, endDate: monthEnd });
  const meals = Meal.findAll({ startDate: monthStart, endDate: monthEnd });
  const budget = Budget.get();
  const goals = NutritionGoal.get();

  const totalSpend = round(sum(expenses, (e) => e.amount));
  const remainingBudget = Math.max(0, round((budget?.monthly || 0) - totalSpend));

  const byCategory = {};
  for (const e of expenses) byCategory[e.category] = round((byCategory[e.category] || 0) + e.amount);
  const sortedCats = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const highestCategory = sortedCats[0]?.[0] || null;

  const dayMap = {};
  for (let i = 0; i < daysElapsed; i++) {
    const iso = addDaysISO(monthStart, i);
    dayMap[iso] = { spend: 0, calories: 0 };
  }
  for (const e of expenses) if (dayMap[e.date]) dayMap[e.date].spend += e.amount;
  for (const m of meals) if (dayMap[m.date]) dayMap[m.date].calories += m.calories;

  const dayValues = Object.values(dayMap);
  const totalCalories = sum(dayValues, (d) => d.calories);
  const daysWithinBudget = dayValues.filter((d) => d.spend <= (budget?.daily || 0)).length;
  const daysCalorieGoalAchieved = dayValues.filter((d) => d.calories > 0 && d.calories <= (goals?.calories || 0)).length;

  return {
    month: monthStart.slice(0, 7),
    monthStart,
    monthEnd,
    daysElapsed,
    totalMonthlyExpenditure: totalSpend,
    remainingMonthlyBudget: remainingBudget,
    averageDailySpending: round(totalSpend / daysElapsed),
    highestSpendingCategory: highestCategory,
    categorySpendingBreakdown: sortedCats.map(([category, amount]) => ({ category, amount })),
    averageDailyCalories: Math.round(totalCalories / daysElapsed),
    averageDailyProtein: Math.round(sum(meals, (m) => m.protein) / daysElapsed),
    daysWithinBudget,
    daysCalorieGoalAchieved,
  };
}

module.exports = { dailySummary, weeklySummary, monthlySummary };
