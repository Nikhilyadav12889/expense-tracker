export default function StatCard({ label, value, sub, subTone = "muted" }) {
  const toneClass = { muted: "text-muted", up: "text-coral-400", down: "text-mint-400" }[subTone];

  return (
    <div className="card p-5">
      <p className="text-xs font-medium text-muted uppercase tracking-wide">{label}</p>
      <p className="font-mono text-2xl font-medium mt-2">{value}</p>
      {sub && <p className={`text-xs mt-1.5 ${toneClass}`}>{sub}</p>}
    </div>
  );
}
