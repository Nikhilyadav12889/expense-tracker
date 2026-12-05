import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import client from "../api/client";
import StatCard from "../components/StatCard.jsx";
import CategoryPieChart from "../components/CategoryPieChart.jsx";
import CategoryLegend from "../components/CategoryLegend.jsx";
import TrendChart from "../components/TrendChart.jsx";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [byCategory, setByCategory] = useState([]);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      client.get("/analytics/summary"),
      client.get("/analytics/by-category"),
      client.get("/analytics/monthly-trend?months=6"),
    ])
      .then(([s, c, t]) => {
        setSummary(s.data);
        setByCategory(c.data);
        setTrend(t.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-6 py-10 text-muted text-sm">Loading dashboard…</div>;
  }

  const changeIsUp = summary.percentChange !== null && summary.percentChange > 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <h1 className="font-display text-2xl font-semibold mb-1">Dashboard</h1>
      <p className="text-sm text-muted mb-7">Your spending, at a glance.</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="This month" value={`$${summary.thisMonthTotal.toFixed(2)}`} />
        <StatCard
          label="vs. last month"
          value={summary.percentChange === null ? "—" : `${Math.abs(summary.percentChange)}%`}
          sub={
            summary.percentChange === null
              ? "No data last month"
              : changeIsUp
              ? "more than last month"
              : "less than last month"
          }
          subTone={summary.percentChange === null ? "muted" : changeIsUp ? "up" : "down"}
        />
        <StatCard label="Transactions" value={summary.transactionCount} sub="logged this month" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-6">
        <div className="card p-5 lg:col-span-3">
          <h2 className="font-display font-semibold mb-4">Spending by category</h2>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-1/2">
              <CategoryPieChart data={byCategory} />
            </div>
            <div className="w-full sm:w-1/2">
              {byCategory.length > 0 && <CategoryLegend data={byCategory} />}
            </div>
          </div>
        </div>

        <div className="card p-5 lg:col-span-2">
          <h2 className="font-display font-semibold mb-4">Last 6 months</h2>
          <TrendChart data={trend} />
        </div>
      </div>
    </div>
  );
}
