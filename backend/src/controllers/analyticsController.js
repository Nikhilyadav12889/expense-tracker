const prisma = require("../utils/prisma");

/**
 * GET /api/analytics/by-category?month=&year=
 * Returns total spend per category for the given month — powers the pie chart.
 */
async function byCategory(req, res) {
  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);

  const expenses = await prisma.expense.findMany({
    where: { userId: req.userId, date: { gte: start, lt: end } },
    include: { category: true },
  });

  const totals = {};
  for (const e of expenses) {
    const key = e.category.name;
    if (!totals[key]) totals[key] = { category: key, color: e.category.color, total: 0 };
    totals[key].total += Number(e.amount);
  }

  res.json(Object.values(totals).sort((a, b) => b.total - a.total));
}

/**
 * GET /api/analytics/monthly-trend?months=6
 * Returns total spend per month for the last N months — powers the trend chart.
 */
async function monthlyTrend(req, res) {
  const months = Number(req.query.months) || 6;
  const now = new Date();
  const results = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = d;
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);

    const agg = await prisma.expense.aggregate({
      where: { userId: req.userId, date: { gte: start, lt: end } },
      _sum: { amount: true },
    });

    results.push({
      month: start.toLocaleString("default", { month: "short", year: "2-digit" }),
      total: Number(agg._sum.amount || 0),
    });
  }

  res.json(results);
}

/**
 * GET /api/analytics/summary
 * Quick stats for dashboard cards: this month's total, last month's total,
 * percent change, and top category.
 */
async function summary(req, res) {
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [thisMonthAgg, lastMonthAgg] = await Promise.all([
    prisma.expense.aggregate({
      where: { userId: req.userId, date: { gte: thisMonthStart, lt: nextMonthStart } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.expense.aggregate({
      where: { userId: req.userId, date: { gte: lastMonthStart, lt: thisMonthStart } },
      _sum: { amount: true },
    }),
  ]);

  const thisMonthTotal = Number(thisMonthAgg._sum.amount || 0);
  const lastMonthTotal = Number(lastMonthAgg._sum.amount || 0);
  const percentChange =
    lastMonthTotal > 0 ? Math.round(((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100) : null;

  res.json({
    thisMonthTotal,
    lastMonthTotal,
    percentChange,
    transactionCount: thisMonthAgg._count,
  });
}

module.exports = { byCategory, monthlyTrend, summary };
