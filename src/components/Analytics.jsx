import GlassCard from './ui/GlassCard';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line
} from 'recharts';

export default function Analytics({ requests = [] }) {
  const total = requests.length;
  const completed = requests.filter(r => r.status === 'completed').length;
  const pending = requests.filter(r => r.status === 'pending').length;
  const assigned = requests.filter(r => r.status === 'assigned').length;
  const completedPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const byType = { medical: 0, food: 0, rescue: 0 };
  requests.forEach(r => { if (byType[r.type] !== undefined) byType[r.type]++; });

  const stats = [
    { label: 'Total Requests', value: total, color: 'from-primary-500 to-primary-600' },
    { label: 'Completed', value: `${completedPct}%`, color: 'from-emerald-400 to-green-500' },
    { label: 'Pending', value: pending, color: 'from-yellow-400 to-orange-400' },
    { label: 'Assigned', value: assigned, color: 'from-purple-400 to-indigo-500' },
  ];

  const pieData = [
    { name: 'Medical', value: byType.medical },
    { name: 'Food', value: byType.food },
    { name: 'Rescue', value: byType.rescue },
  ];

  const barData = Object.entries(byType).map(([type, count]) => ({
    name: type,
    count
  }));

  const progressData = [
    { name: 'Start', completed: 0 },
    { name: 'Mid', completed: Math.floor(completed / 2) },
    { name: 'Now', completed: completed },
  ];

  const COLORS = ['#f43f5e', '#22c55e', '#3b82f6'];

  return (
    <div className="space-y-8">

      {/* 🔥 Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map(s => (
          <GlassCard key={s.label} hover>
            <div className="relative">
              <p className="text-xs text-dark-400 uppercase tracking-wider">{s.label}</p>

              <p className={`text-4xl font-extrabold mt-3 bg-linear-to-r ${s.color} bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]`}>
                {s.value}
              </p>

              {/* subtle glow */}
              <div className={`absolute inset-0 opacity-20 blur-xl bg-linear-to-r ${s.color}`} />
            </div>
          </GlassCard>
        ))}
      </div>

      {/* 📊 Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* 📈 Line */}
        <GlassCard>
          <h3 className="text-lg font-semibold mb-4 text-white/90">Progress</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={progressData}>
              <defs>
                <linearGradient id="lineGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={0.8}/>
                  <stop offset="100%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="name" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip contentStyle={{ background: '#111', border: 'none' }} />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        {/* 🥧 Pie */}
        <GlassCard>
          <h3 className="text-lg font-semibold mb-4 text-white/90">Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                outerRadius={90}
                innerRadius={50}
                paddingAngle={4}
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                    style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.15))' }}
                  />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#111', border: 'none' }} />
            </PieChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* 📊 Bar */}
      <GlassCard>
        <h3 className="text-lg font-semibold mb-4 text-white/90">Requests by Type</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="name" stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip contentStyle={{ background: '#111', border: 'none' }} />
            <Bar
              dataKey="count"
              radius={[8, 8, 0, 0]}
            >
              {barData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* 📋 Table */}
      <GlassCard>
        <h3 className="text-lg font-semibold mb-4 text-white/90">Recent Requests</h3>
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-sm">
            <thead className="text-dark-400 border-b border-white/10">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.slice(0, 6).map((r, i) => (
                <tr
                  key={i}
                  className="border-b border-white/5 hover:bg-white/5 transition"
                >
                  <td className="p-3">{r.title || 'N/A'}</td>
                  <td className="p-3 capitalize">{r.type}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-md text-xs font-medium
                      ${r.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        r.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Existing Bars */}
      <GlassCard>
        <h3 className="text-lg font-semibold mb-4 text-white/90">Requests by Type</h3>
        <div className="space-y-3">
          {Object.entries(byType).map(([type, count]) => {
            const pct = total > 0 ? (count / total) * 100 : 0;
            const colors = { medical: 'bg-red-500', food: 'bg-green-500', rescue: 'bg-blue-500' };
            return (
              <div key={type} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="capitalize text-dark-300">{type}</span>
                  <span className="text-dark-400">{count} ({Math.round(pct)}%)</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${colors[type] || 'bg-primary-500'} rounded-full transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

    </div>
  );
}