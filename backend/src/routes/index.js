const express = require("express");

const router = express.Router();

router.use("/expenses", require("./expenseRoutes"));
router.use("/meals", require("./mealRoutes"));
router.use("/budgets", require("./budgetRoutes"));
router.use("/nutrition-goals", require("./nutritionGoalRoutes"));
router.use("/settings", require("./settingsRoutes"));
router.use("/analytics", require("./analyticsRoutes"));

router.get("/health", (req, res) => res.json({ status: "ok" }));

module.exports = router;
