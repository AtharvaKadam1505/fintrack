'use client';

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a2235] border border-white/10 rounded-xl p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-2 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-mono font-bold">{formatCurrency(p.value, true)}</span>
        </div>
      ))}
    </div>
  );
}

export default function MonthlyChart({ data }) {
  if (!data?.length) return (
    <div className="bg-[#0f1420] rounded-2xl border border-white/5 p-6 flex items-center justify-center h-64">
      <p className="text-slate-500 text-sm">No data available</p>
    </div>
  );

  return (
    <div className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 animate-slide-up opacity-0 delay-200" style={{ animationFillMode: 'forwards' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900">Monthly Overview</h3>
          <p className="text-xs text-slate-500 mt-0.5">Income vs Expenses trend</p>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-xs text-slate-500">
          {[['#22c55e','Income'],['#ef4444','Expenses'],['#38bdf8','Balance']].map(([color, label]) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
          <defs>
            {[['income','#22c55e',0.3],['expenses','#ef4444',0.25],['balance','#38bdf8',0.2]].map(([key, color, opacity]) => (
              <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={color} stopOpacity={opacity} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => formatCurrency(v, true)} />
          <Tooltip content={<ChartTooltip />} />
          {[
            { key: 'income',   name: 'Income',   color: '#22c55e', dash: undefined },
            { key: 'expenses', name: 'Expenses', color: '#ef4444', dash: undefined },
            { key: 'balance',  name: 'Balance',  color: '#38bdf8', dash: '4 2'    },
          ].map(({ key, name, color, dash }) => (
            <Area key={key} type="monotone" dataKey={key} name={name}
              stroke={color} strokeWidth={key === 'balance' ? 1.5 : 2}
              strokeDasharray={dash} fill={`url(#grad-${key})`}
              dot={false} activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
