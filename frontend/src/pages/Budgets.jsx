import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import client from "../api/client";
import BudgetCard from "../components/BudgetCard.jsx";

const now = new Date();

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadBudgets() {
    const res = await client.get("/budgets", {
      params: { month: now.getMonth() + 1, year: now.getFullYear() },
    });
    setBudgets(res.data);
  }

  useEffect(() => {
    Promise.all([client.get("/categories"), loadBudgets()])
      .then(([c]) => setCategories(c.data))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!categoryId || !amount) return;
    await client.post("/budgets", {
      categoryId,
      amount,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });
    setCategoryId("");
    setAmount("");
    loadBudgets();
  }

  const budgetedCategoryIds = new Set(budgets.map((b) => b.categoryId));
  const availableCategories = categories.filter((c) => !budgetedCategoryIds.has(c.id));

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="font-display text-2xl font-semibold mb-1">Budgets</h1>
      <p className="text-sm text-muted mb-7">
        Set a monthly limit per category — {now.toLocaleString("default", { month: "long" })}{" "}
        {now.getFullYear()}.
      </p>

      {availableCategories.length > 0 && (
        <form onSubmit={handleSubmit} className="card p-5 mb-6 flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1">
            <label className="text-xs font-medium text-muted mb-1.5 block">Category</label>
            <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              <option value="" disabled>
                Select a category
              </option>
              {availableCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:w-40">
            <label className="text-xs font-medium text-muted mb-1.5 block">Monthly limit</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary flex items-center justify-center gap-1.5 sm:w-auto">
            <Plus size={16} /> Set budget
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : budgets.length === 0 ? (
        <p className="text-sm text-muted">No budgets set yet — add one above to start tracking.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {budgets.map((b) => (
            <BudgetCard key={b.id} budget={b} />
          ))}
        </div>
      )}
    </div>
  );
}
