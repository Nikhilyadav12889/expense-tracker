const express = require("express");
const { byCategory, monthlyTrend, summary } = require("../controllers/analyticsController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/by-category", byCategory);
router.get("/monthly-trend", monthlyTrend);
router.get("/summary", summary);

module.exports = router;
