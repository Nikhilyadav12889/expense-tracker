const prisma = require("../utils/prisma");

async function listBudgets(req, res) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();

  const budgets = await prisma.budget.findMany({
    where: { userId: req.userId, month, year },
    include: { category: true },
  });

  // For each budget, compute how much has actually been spent in that
  // category during that month so the frontend can render progress bars.
  const withSpend = await Promise.all(
    budgets.map(async (budget) => {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);
      const agg = await prisma.expense.aggregate({
        where: {
          userId: req.userId,
          categoryId: budget.categoryId,
          date: { gte: start, lt: end },
        },
        _sum: { amount: true },
      });
      const spent = Number(agg._sum.amount || 0);
      const amount = Number(budget.amount);
      return {
        ...budget,
        amount,
        spent,
        remaining: amount - spent,
        percentUsed: amount > 0 ? Math.round((spent / amount) * 100) : 0,
        isOverBudget: spent > amount,
      };
    })
  );

  res.json(withSpend);
}

async function upsertBudget(req, res) {
  try {
    const { categoryId, amount, month, year } = req.body;
    if (!categoryId || amount === undefined || !month || !year) {
      return res.status(400).json({ error: "categoryId, amount, month, and year are required" });
    }

    const budget = await prisma.budget.upsert({
      where: {
        userId_categoryId_month_year: {
          userId: req.userId,
          categoryId: Number(categoryId),
          month: Number(month),
          year: Number(year),
        },
      },
      update: { amount },
      create: {
        amount,
        month: Number(month),
        year: Number(year),
        categoryId: Number(categoryId),
        userId: req.userId,
      },
      include: { category: true },
    });

    res.status(201).json(budget);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save budget" });
  }
}

async function deleteBudget(req, res) {
  const id = Number(req.params.id);
  const existing = await prisma.budget.findFirst({ where: { id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: "Budget not found" });

  await prisma.budget.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listBudgets, upsertBudget, deleteBudget };
