import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = {
  high: 'hsl(0, 84%, 60%)',
  medium: 'hsl(38, 92%, 50%)',
  low: 'hsl(152, 69%, 40%)',
};

export default function RiskChart({ data }) {
  const chartData = [
    { name: 'High Risk', value: data?.high || 3, color: COLORS.high },
    { name: 'Medium Risk', value: data?.medium || 4, color: COLORS.medium },
    { name: 'Low Risk', value: data?.low || 5, color: COLORS.low },
  ];

  return (
    <div className="risk-chart-wrapper">
      <ResponsiveContainer width={200} height={200}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={4}
            dataKey="value"
            stroke="none"
          >
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-primary)',
              borderRadius: '8px',
              fontSize: '13px',
              boxShadow: 'var(--shadow-lg)',
            }}
            itemStyle={{ color: 'var(--text-primary)' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
