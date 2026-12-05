import { useEffect, useRef, useState } from "react";
import { Sparkles, Plus } from "lucide-react";
import client from "../api/client";

export default function AddExpenseForm({ categories, onCreated }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [suggestion, setSuggestion] = useState(null);
  const [userPickedCategory, setUserPickedCategory] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const debounceRef = useRef(null);

  // Debounced call to the smart-categorization endpoint as the user types
  // a description. Only auto-applies the suggestion if the user hasn't
  // manually chosen a category themselves.
  useEffect(() => {
    if (!description.trim()) {
      setSuggestion(null);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await client.post("/expenses/suggest-category", { description });
        setSuggestion(res.data);
        if (!userPickedCategory && res.data.confidence > 0) {
          const match = categories.find((c) => c.name === res.data.category);
          if (match) setCategoryId(String(match.id));
        }
      } catch {
        // Silently ignore — categorization is a nice-to-have, not critical path.
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [description]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSubmit(e) {
    e.preventDefault();
    if (!description || !amount || !categoryId) return;
    setSubmitting(true);
    try {
      await client.post("/expenses", { description, amount, categoryId, date });
      setDescription("");
      setAmount("");
      setCategoryId("");
      setSuggestion(null);
      setUserPickedCategory(false);
      onCreated();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5">
      <h2 className="font-display font-semibold mb-4">Add an expense</h2>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-2">
          <label className="text-xs font-medium text-muted mb-1.5 block">Description</label>
          <input
            className="input"
            placeholder="e.g. Starbucks coffee"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted mb-1.5 block">Amount</label>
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

        <div>
          <label className="text-xs font-medium text-muted mb-1.5 block">Date</label>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="sm:col-span-3">
          <label className="text-xs font-medium text-muted mb-1.5 flex items-center gap-1.5">
            Category
            {suggestion && suggestion.confidence > 0 && !userPickedCategory && (
              <span className="inline-flex items-center gap-1 text-gold-400 normal-case font-normal">
                <Sparkles size={11} /> auto-suggested
              </span>
            )}
          </label>
          <select
            className="input"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setUserPickedCategory(true);
            }}
            required
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button type="submit" disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-1.5">
            <Plus size={16} /> Add
          </button>
        </div>
      </div>
    </form>
  );
}
