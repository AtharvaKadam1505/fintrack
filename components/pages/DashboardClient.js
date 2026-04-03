'use client';

import { useMemo, useEffect, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { computeSummary, generateMonthlyData, generateCategoryBreakdown } from '@/lib/data';
import { formatCurrency, cn } from '@/lib/utils';
import SummaryCards      from '@/components/SummaryCards';
import MonthlyChart      from '@/components/MonthlyChart';
import SpendingBreakdown from '@/components/SpendingBreakdown';
import TransactionRow    from '@/components/TransactionRow';
import { Shield, Eye, Plus, ArrowRight, TrendingUp, TrendingDown } from 'lucide-react';

/* Animated counter hook */
function useCountUp(target, duration = 800) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      setValue(Math.round(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return value;
}

function AnimatedStat({ label, value, positive, prefix = '' }) {
  const animated = useCountUp(value, 700);
  return (
    <div className="text-center">
      <p className={cn('text-2xl font-display font-bold tabular-nums', positive ? 'text-emerald-400' : 'text-red-400')}>
        {prefix}{formatCurrency(animated, true)}
      </p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}

export default function DashboardClient() {
  const { transactions, role, openModal } = useStore();
  const isAdmin = role === 'admin';

  const summary      = useMemo(() => computeSummary(transactions),            [transactions]);
  const monthlyData  = useMemo(() => generateMonthlyData(transactions),       [transactions]);
  const categoryData = useMemo(() => generateCategoryBreakdown(transactions), [transactions]);
  const recentTx     = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8),
    [transactions]
  );

  // Month-over-month changes
  const lastTwo = monthlyData.slice(-2);
  const cur  = lastTwo[lastTwo.length - 1];
  const prev = lastTwo[lastTwo.length - 2];
  const expChange = prev && cur ? ((cur.expenses - prev.expenses) / prev.expenses) * 100 : null;
  const incChange = prev && cur ? ((cur.income   - prev.income)   / prev.income)   * 100 : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between animate-fade-in">
        <div>
          <h1 className="font-display font-bold text-2xl text-white dark:text-white light:text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Your financial overview at a glance</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border',
            isAdmin ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-sky-500/10 border-sky-500/30 text-sky-400'
          )}>
            {isAdmin ? <Shield size={11} /> : <Eye size={11} />}
            {isAdmin ? 'Admin' : 'Viewer'}
          </span>
          {isAdmin && (
            <button
              onClick={() => openModal('add')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
            >
              <Plus size={12} /> Add Transaction
            </button>
          )}
        </div>
      </div>

      {/* KPI cards */}
      <SummaryCards summary={summary} />

      {/* MoM quick stats */}
      {cur && prev && (
        <div className="grid grid-cols-2 gap-4 animate-slide-up opacity-0 delay-300" style={{ animationFillMode: 'forwards' }}>
          {[
            { label: `Income vs ${prev.label}`, value: incChange, curr: cur.income,   positive: true  },
            { label: `Expenses vs ${prev.label}`, value: expChange, curr: cur.expenses, positive: false },
          ].map(({ label, value, curr, positive }) => {
            const isUp = value > 0;
            const isGood = positive ? isUp : !isUp;
            return (
              <div key={label} className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 mb-1">{label}</p>
                  <p className="text-lg font-mono font-bold text-white dark:text-white light:text-slate-900">{formatCurrency(curr, true)}</p>
                </div>
                {value !== null && (
                  <div className={cn('flex items-center gap-1 text-sm font-semibold px-3 py-1.5 rounded-xl',
                    isGood ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                  )}>
                    {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {Math.abs(value).toFixed(1)}%
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3"><MonthlyChart      data={monthlyData}  /></div>
        <div className="lg:col-span-2"><SpendingBreakdown data={categoryData} /></div>
      </div>

      {/* Recent transactions */}
      <div className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-5 animate-slide-up opacity-0 delay-400" style={{ animationFillMode: 'forwards' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900">Recent Transactions</h3>
            <p className="text-xs text-slate-500 mt-0.5">Last {recentTx.length} entries</p>
          </div>
          <Link href="/transactions" className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
            View all <ArrowRight size={12} />
          </Link>
        </div>

        {recentTx.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-3xl mb-2">📭</p>
            <p className="text-sm text-slate-500 mb-3">No transactions yet</p>
            {isAdmin && (
              <button
                onClick={() => openModal('add')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/15 transition-all"
              >
                <Plus size={12} /> Add your first transaction
              </button>
            )}
          </div>
        ) : (
          <div>
            {recentTx.map(tx => <TransactionRow key={tx.id} transaction={tx} compact />)}
          </div>
        )}
      </div>
    </div>
  );
}
