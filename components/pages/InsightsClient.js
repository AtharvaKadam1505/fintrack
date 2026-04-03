'use client';

import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { computeSummary, generateMonthlyData, generateCategoryBreakdown } from '@/lib/data';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { Award, Zap, Target, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

/* ── Tooltip ── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a2235] border border-white/10 rounded-xl p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color ?? p.fill }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-mono font-bold">{formatCurrency(p.value, true)}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Insight card ── */
function Card({ icon: Icon, title, value, sub, color = 'emerald', delay = 0 }) {
  const cls = {
    emerald: 'text-emerald-400 bg-emerald-400/10',
    red:     'text-red-400     bg-red-400/10',
    amber:   'text-amber-400   bg-amber-400/10',
    sky:     'text-sky-400     bg-sky-400/10',
    violet:  'text-violet-400  bg-violet-400/10',
  }[color];
  return (
    <div
      className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-5 card-glow animate-slide-up opacity-0"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', cls)}>
        <Icon size={17} />
      </div>
      <p className="text-xs text-slate-500 mb-1">{title}</p>
      <p className="text-lg font-display font-bold text-white dark:text-white light:text-slate-900 mb-1 truncate">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

export default function InsightsClient() {
  const { transactions } = useStore();

  const summary      = useMemo(() => computeSummary(transactions),           [transactions]);
  const monthlyData  = useMemo(() => generateMonthlyData(transactions),      [transactions]);
  const categoryData = useMemo(() => generateCategoryBreakdown(transactions), [transactions]);

  /* derived insights */
  const topCat      = categoryData[0];
  const lastTwo     = monthlyData.slice(-2);
  const cur         = lastTwo[lastTwo.length - 1];
  const prev        = lastTwo[lastTwo.length - 2];

  const pctChange = (a, b) => b && b !== 0 ? ((a - b) / Math.abs(b)) * 100 : null;
  const expChg    = pctChange(cur?.expenses, prev?.expenses);
  const incChg    = pctChange(cur?.income,   prev?.income);
  const balChg    = pctChange(cur?.balance,  prev?.balance);

  const freqMap = {};
  transactions.forEach(t => { freqMap[t.category] = (freqMap[t.category] ?? 0) + 1; });
  const [freqCatId, freqCount] = Object.entries(freqMap).sort((a, b) => b[1] - a[1])[0] ?? [];
  const freqLabel = transactions.find(t => t.category === freqCatId)?.categoryData?.label ?? freqCatId;

  const largestTx = [...transactions].sort((a, b) => b.amount - a.amount)[0];

  const thirtyAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const dailyAvg  = transactions.filter(t => t.type === 'expense' && t.date >= thirtyAgo)
    .reduce((s, t) => s + t.amount, 0) / 30;

  const balBars   = monthlyData.map(m => ({ ...m, fill: m.balance >= 0 ? '#22c55e' : '#ef4444' }));
  const catBars   = categoryData.slice(0, 6);

  if (!transactions.length) return (
    <div className="flex flex-col items-center justify-center py-40 text-slate-500">
      <p className="text-5xl mb-4">📊</p>
      <p className="text-base font-medium mb-1">No data to analyse</p>
      <p className="text-sm">Add some transactions to see insights</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="animate-fade-in">
        <h1 className="font-display font-bold text-2xl text-white dark:text-white light:text-slate-900">Insights</h1>
        <p className="text-slate-500 text-sm mt-1">Patterns and observations from your financial data</p>
      </div>

      {/* ── Key insight cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon={Award}         title="Top Spending Category" value={topCat?.label ?? '—'}            sub={topCat ? `${formatCurrency(topCat.amount, true)} · ${topCat.percentage.toFixed(0)}% of expenses` : ''} color="amber"  delay={0}   />
        <Card icon={Zap}           title="Daily Avg Spend (30d)" value={formatCurrency(dailyAvg, true)}  sub="Based on last 30 days"                                                                                   color="violet" delay={100} />
        <Card icon={Target}        title="Most Used Category"    value={freqLabel ?? '—'}                sub={freqCount ? `${freqCount} transactions` : ''}                                                            color="sky"    delay={200} />
        <Card icon={AlertTriangle} title="Largest Transaction"   value={largestTx ? formatCurrency(largestTx.amount, true) : '—'} sub={largestTx?.description}                                              color={largestTx?.type === 'income' ? 'emerald' : 'red'} delay={300} />
      </div>

      {/* ── Monthly comparison ── */}
      {prev && cur && (
        <div
          className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 animate-slide-up opacity-0 delay-200"
          style={{ animationFillMode: 'forwards' }}
        >
          <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900 mb-0.5">Monthly Comparison</h3>
          <p className="text-xs text-slate-500 mb-5">{prev.label} → {cur.label}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Income',      prev: prev.income,   curr: cur.income,   chg: incChg, good: true  },
              { label: 'Expenses',    prev: prev.expenses, curr: cur.expenses, chg: expChg, good: false },
              { label: 'Net Balance', prev: prev.balance,  curr: cur.balance,  chg: balChg, good: true  },
            ].map(({ label, prev: p, curr: c, chg, good }) => {
              const isUp   = chg > 0;
              const isGood = good ? isUp : !isUp;
              return (
                <div key={label} className="bg-white/3 rounded-xl p-4 border border-white/5">
                  <p className="text-xs text-slate-500 mb-3">{label}</p>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-lg font-mono font-bold text-white dark:text-white light:text-slate-900">{formatCurrency(c, true)}</p>
                      <p className="text-xs text-slate-600 mt-0.5">prev: {formatCurrency(p, true)}</p>
                    </div>
                    {chg !== null && (
                      <span className={cn(
                        'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
                        isGood ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      )}>
                        {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                        {Math.abs(chg).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Balance bar chart ── */}
      <div
        className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 animate-slide-up opacity-0 delay-300"
        style={{ animationFillMode: 'forwards' }}
      >
        <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900 mb-0.5">Net Balance by Month</h3>
        <p className="text-xs text-slate-500 mb-5">Green = surplus · Red = deficit</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={balBars} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => formatCurrency(v, true)} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="balance" name="Net Balance" radius={[4, 4, 0, 0]}>
              {balBars.map((e, i) => <Cell key={i} fill={e.fill} fillOpacity={0.8} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Category horizontal bars ── */}
      <div
        className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 animate-slide-up opacity-0 delay-400"
        style={{ animationFillMode: 'forwards' }}
      >
        <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900 mb-0.5">Expenses by Category</h3>
        <p className="text-xs text-slate-500 mb-5">Top {catBars.length} spending categories (all time)</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={catBars} layout="vertical" margin={{ top: 0, right: 60, left: 70, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => formatCurrency(v, true)} />
            <YAxis type="category" dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="amount" name="Amount" radius={[0, 4, 4, 0]}>
              {catBars.map((e, i) => <Cell key={i} fill={e.color} fillOpacity={0.85} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── Savings health ── */}
      <div
        className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-6 animate-slide-up opacity-0 delay-500"
        style={{ animationFillMode: 'forwards' }}
      >
        <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900 mb-0.5">Savings Health</h3>
        <p className="text-xs text-slate-500 mb-5">Based on all recorded transactions</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {/* Savings rate */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-400">Savings Rate</span>
              <span className={cn('text-sm font-mono font-bold',
                summary.savingsRate >= 20 ? 'text-emerald-400' :
                summary.savingsRate >= 10 ? 'text-amber-400'  : 'text-red-400'
              )}>
                {summary.savingsRate.toFixed(1)}%
              </span>
            </div>
            <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all duration-1000',
                  summary.savingsRate >= 20 ? 'bg-gradient-to-r from-emerald-500 to-green-400' :
                  summary.savingsRate >= 10 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' :
                                             'bg-gradient-to-r from-red-500 to-orange-400'
                )}
                style={{ width: `${Math.min(Math.max(summary.savingsRate, 0), 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-600 mt-1.5">
              <span>0%</span><span className="text-amber-500">10% min</span><span className="text-emerald-500">20%+ ideal</span>
            </div>
            <p className="text-xs text-slate-500 mt-3 leading-relaxed">
              {summary.savingsRate >= 20
                ? '✅ Great savings rate! You\'re saving more than the recommended 20%.'
                : summary.savingsRate >= 10
                  ? '⚠️ Moderate savings. Try to push above 20% for better security.'
                  : '🚨 Low savings rate. Consider reducing discretionary spending.'}
            </p>
          </div>

          {/* Income vs expense breakdown */}
          <div className="space-y-3">
            {[
              { label: 'Total Income',   value: summary.income,   color: 'text-emerald-400' },
              { label: 'Total Expenses', value: summary.expenses, color: 'text-red-400'     },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-slate-400">{label}</span>
                <span className={cn('text-sm font-mono font-bold', color)}>{formatCurrency(value, true)}</span>
              </div>
            ))}
            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium text-white dark:text-white light:text-slate-900">Net Saved</span>
              <span className={cn('text-sm font-mono font-bold', summary.balance >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                {formatCurrency(summary.balance, true)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
