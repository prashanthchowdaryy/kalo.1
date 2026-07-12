const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const ctrl = require("../controllers/settingsController");

const router = express.Router();

router.get("/", asyncHandler(ctrl.get));
router.put("/", asyncHandler(ctrl.update));

module.exports = router;
