const prisma = require("../utils/prisma");
const { suggestCategory } = require("../utils/categorize");

async function listExpenses(req, res) {
  const { categoryId, startDate, endDate, search, page = 1, limit = 20 } = req.query;

  const where = {
    userId: req.userId,
    ...(categoryId && { categoryId: Number(categoryId) }),
    ...(search && { description: { contains: String(search), mode: "insensitive" } }),
    ...((startDate || endDate) && {
      date: {
        ...(startDate && { gte: new Date(String(startDate)) }),
        ...(endDate && { lte: new Date(String(endDate)) }),
      },
    }),
  };

  const [expenses, total] = await Promise.all([
    prisma.expense.findMany({
      where,
      include: { category: true },
      orderBy: { date: "desc" },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
    }),
    prisma.expense.count({ where }),
  ]);

  res.json({ expenses, total, page: Number(page), limit: Number(limit) });
}

async function createExpense(req, res) {
  try {
    const { amount, description, date, categoryId } = req.body;
    if (!amount || !description || !categoryId) {
      return res.status(400).json({ error: "amount, description, and categoryId are required" });
    }

    const category = await prisma.category.findFirst({
      where: { id: Number(categoryId), userId: req.userId },
    });
    if (!category) return res.status(400).json({ error: "Invalid category" });

    const expense = await prisma.expense.create({
      data: {
        amount,
        description,
        date: date ? new Date(date) : new Date(),
        categoryId: Number(categoryId),
        userId: req.userId,
      },
      include: { category: true },
    });

    res.status(201).json(expense);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create expense" });
  }
}

async function updateExpense(req, res) {
  const id = Number(req.params.id);
  const existing = await prisma.expense.findFirst({ where: { id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: "Expense not found" });

  const { amount, description, date, categoryId } = req.body;
  const expense = await prisma.expense.update({
    where: { id },
    data: {
      ...(amount !== undefined && { amount }),
      ...(description !== undefined && { description }),
      ...(date !== undefined && { date: new Date(date) }),
      ...(categoryId !== undefined && { categoryId: Number(categoryId) }),
    },
    include: { category: true },
  });
  res.json(expense);
}

async function deleteExpense(req, res) {
  const id = Number(req.params.id);
  const existing = await prisma.expense.findFirst({ where: { id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: "Expense not found" });

  await prisma.expense.delete({ where: { id } });
  res.status(204).send();
}

/**
 * POST /api/expenses/suggest-category
 * Body: { description: string }
 * Returns a suggested category name + confidence score. The frontend
 * calls this as the user types a description, then lets them accept
 * or override the suggestion.
 */
async function suggestCategoryHandler(req, res) {
  const { description = "" } = req.body;
  const suggestion = suggestCategory(description);
  res.json(suggestion);
}

module.exports = {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  suggestCategoryHandler,
};
