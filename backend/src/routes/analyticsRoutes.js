const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const ctrl = require("../controllers/analyticsController");

const router = express.Router();

router.get("/daily", asyncHandler(ctrl.daily));
router.get("/weekly", asyncHandler(ctrl.weekly));
router.get("/monthly", asyncHandler(ctrl.monthly));

module.exports = router;
