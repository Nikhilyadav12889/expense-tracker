import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import CategoryBadge from "./CategoryBadge.jsx";

export default function ExpenseRow({ expense, onDelete }) {
  return (
    <div className="group flex items-center gap-3 py-3.5 border-b border-ink-800 last:border-0">
      <div className="w-20 shrink-0 text-xs text-muted font-mono">
        {format(new Date(expense.date), "MMM d")}
      </div>
      <CategoryBadge name={expense.category.name} color={expense.category.color} />
      <span className="text-sm truncate">{expense.description}</span>
      <span className="leader" />
      <span className="font-mono text-sm font-medium shrink-0">
        ${Number(expense.amount).toFixed(2)}
      </span>
      <button
        onClick={() => onDelete(expense.id)}
        className="opacity-0 group-hover:opacity-100 text-muted hover:text-coral-400 transition-all shrink-0"
        title="Delete"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}
