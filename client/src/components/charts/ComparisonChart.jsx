import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['hsl(247, 87%, 59%)', 'hsl(263, 80%, 58%)'];

export default function ComparisonChart({ contractA, contractB }) {
  const data = [
    {
      category: 'Financial',
      'Contract A': contractA?.financial || 0,
      'Contract B': contractB?.financial || 0,
    },
    {
      category: 'Legal',
      'Contract A': contractA?.legal || 0,
      'Contract B': contractB?.legal || 0,
    },
    {
      category: 'Flexibility',
      'Contract A': contractA?.flexibility || 0,
      'Contract B': contractB?.flexibility || 0,
    },
  ];

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data} barGap={8}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-secondary)"
            vertical={false}
          />
          <XAxis
            dataKey="category"
            tick={{ fill: 'var(--text-secondary)', fontSize: 13 }}
            axisLine={{ stroke: 'var(--border-primary)' }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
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
          <Bar dataKey="Contract A" fill={COLORS[0]} radius={[6, 6, 0, 0]} barSize={32} />
          <Bar dataKey="Contract B" fill={COLORS[1]} radius={[6, 6, 0, 0]} barSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
