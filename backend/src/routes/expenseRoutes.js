const express = require("express");
const {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  suggestCategoryHandler,
} = require("../controllers/expenseController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

router.get("/", listExpenses);
router.post("/", createExpense);
router.post("/suggest-category", suggestCategoryHandler);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

module.exports = router;
