import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const data = [
  { week: 'Week 1', progress: 28 },
  { week: 'Week 2', progress: 38 },
  { week: 'Week 3', progress: 44 },
  { week: 'Week 4', progress: 58 },
  { week: 'Week 5', progress: 67 },
  { week: 'Week 6', progress: 74 },
]

function LearningChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="studentProgress" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip
            formatter={(value) => [`${value}%`, 'Progress']}
            contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0', fontSize: 12 }}
          />
          <Area type="monotone" dataKey="progress" stroke="#2563eb" strokeWidth={3} fill="url(#studentProgress)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default LearningChart
