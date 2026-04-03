'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/utils';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[#1a2235] border border-white/10 rounded-xl p-3 shadow-xl text-xs">
      <div className="flex items-center gap-2 mb-1">
        <span>{d.icon}</span>
        <span className="text-white font-medium">{d.label}</span>
      </div>
      <p className="text-slate-400">{formatCurrency(d.amount)} · {d.percentage.toFixed(1)}%</p>
    </div>
  );
}

export default function SpendingBreakdown({ data }) {
  if (!data.length) return (
    <div className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 flex items-center justify-center h-64">
      <p className="text-slate-500 text-sm">No expense data</p>
    </div>
  );

  const top5   = data.slice(0, 5);
  const rest   = data.slice(5);
  const restAmt = rest.reduce((s, c) => s + c.amount, 0);
  const chartData = restAmt > 0
    ? [...top5, { category: 'other', label: 'Others', color: '#374151', icon: '💳', amount: restAmt, percentage: rest.reduce((s, c) => s + c.percentage, 0) }]
    : top5;

  const total = data.reduce((s, c) => s + c.amount, 0);

  return (
    <div
      className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 animate-slide-up opacity-0 delay-300"
      style={{ animationFillMode: 'forwards' }}
    >
      <div className="mb-5">
        <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900">Spending Breakdown</h3>
        <p className="text-xs text-slate-500 mt-0.5">By category</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Donut */}
        <div className="relative flex-shrink-0">
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%" cy="50%"
                innerRadius={50} outerRadius={75}
                paddingAngle={2} dataKey="amount"
                startAngle={90} endAngle={-270}
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-xs text-slate-500">Total</p>
              <p className="text-sm font-mono font-bold text-white dark:text-white light:text-slate-900">
                {formatCurrency(total, true)}
              </p>
            </div>
          </div>
        </div>

        {/* Legend bars */}
        <div className="flex-1 space-y-2.5 w-full">
          {chartData.map((cat, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-sm flex-shrink-0">{cat.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs text-slate-400 truncate">{cat.label}</span>
                  <span className="text-xs font-mono text-slate-400 ml-2">{cat.percentage.toFixed(0)}%</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${cat.percentage}%`, background: cat.color }}
                  />
                </div>
              </div>
              <span className="text-xs font-mono text-slate-500 flex-shrink-0 w-14 text-right">
                {formatCurrency(cat.amount, true)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
