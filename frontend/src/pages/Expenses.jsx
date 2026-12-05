import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import client from "../api/client";
import AddExpenseForm from "../components/AddExpenseForm.jsx";
import ExpenseRow from "../components/ExpenseRow.jsx";

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadExpenses() {
    const params = {};
    if (search) params.search = search;
    if (categoryId) params.categoryId = categoryId;
    const res = await client.get("/expenses", { params });
    setExpenses(res.data.expenses);
  }

  useEffect(() => {
    client.get("/categories").then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    loadExpenses().finally(() => setLoading(false));
  }, [search, categoryId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete(id) {
    await client.delete(`/expenses/${id}`);
    loadExpenses();
  }

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="font-display text-2xl font-semibold mb-1">Expenses</h1>
      <p className="text-sm text-muted mb-7">Every transaction, logged and categorized.</p>

      <div className="mb-6">
        <AddExpenseForm categories={categories} onCreated={loadExpenses} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input pl-9"
            placeholder="Search expenses…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input sm:w-52" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card px-5">
        <div className="flex items-center justify-between py-3.5 border-b border-ink-800">
          <span className="text-xs font-medium text-muted uppercase tracking-wide">
            {expenses.length} transaction{expenses.length !== 1 && "s"}
          </span>
          <span className="text-xs font-medium text-muted uppercase tracking-wide">
            Total: <span className="font-mono text-paper">${total.toFixed(2)}</span>
          </span>
        </div>

        {loading ? (
          <p className="text-sm text-muted py-8 text-center">Loading…</p>
        ) : expenses.length === 0 ? (
          <p className="text-sm text-muted py-8 text-center">No expenses match. Add one above.</p>
        ) : (
          expenses.map((e) => <ExpenseRow key={e.id} expense={e} onDelete={handleDelete} />)
        )}
      </div>
    </div>
  );
}
