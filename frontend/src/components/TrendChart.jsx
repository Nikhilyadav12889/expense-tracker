import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

export default function TrendChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#1B212D" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#8B93A6", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "#1B212D" }}
            formatter={(value) => [`$${Number(value).toFixed(2)}`, "Spent"]}
            contentStyle={{
              background: "#1B212D",
              border: "1px solid #262E3D",
              borderRadius: 8,
              fontSize: 13,
            }}
          />
          <Bar dataKey="total" fill="#E8B24D" radius={[4, 4, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
