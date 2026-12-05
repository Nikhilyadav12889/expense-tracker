export default function CategoryLegend({ data }) {
  const total = data.reduce((sum, d) => sum + d.total, 0);

  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.category} className="flex items-center gap-2.5 text-sm">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
          <span className="flex-1 truncate">{d.category}</span>
          <span className="font-mono text-muted">
            {total > 0 ? Math.round((d.total / total) * 100) : 0}%
          </span>
          <span className="font-mono w-16 text-right">${d.total.toFixed(2)}</span>
        </li>
      ))}
    </ul>
  );
}
