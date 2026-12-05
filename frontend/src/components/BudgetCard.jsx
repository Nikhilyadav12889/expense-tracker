import CategoryBadge from "./CategoryBadge.jsx";

export default function BudgetCard({ budget }) {
  const pct = Math.min(budget.percentUsed, 100);
  const barColor = budget.isOverBudget ? "bg-coral-400" : pct > 80 ? "bg-gold-400" : "bg-mint-400";

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <CategoryBadge name={budget.category.name} color={budget.category.color} />
        {budget.isOverBudget && (
          <span className="text-xs font-medium text-coral-400">Over budget</span>
        )}
      </div>

      <div className="flex items-baseline justify-between mb-2">
        <span className="font-mono text-lg font-medium">${budget.spent.toFixed(2)}</span>
        <span className="text-xs text-muted">of ${budget.amount.toFixed(2)}</span>
      </div>

      <div className="h-1.5 bg-ink-800 rounded-full overflow-hidden">
        <div className={`h-full ${barColor} transition-all`} style={{ width: `${pct}%` }} />
      </div>

      <p className="text-xs text-muted mt-2">
        {budget.isOverBudget
          ? `$${Math.abs(budget.remaining).toFixed(2)} over`
          : `$${budget.remaining.toFixed(2)} left`}
      </p>
    </div>
  );
}
