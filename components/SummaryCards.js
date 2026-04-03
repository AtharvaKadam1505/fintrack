'use client';

import { TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

const COLORS = {
  emerald: { iconBg: 'bg-emerald-400/10', icon: 'text-emerald-400', glow: 'hover:shadow-emerald-500/10' },
  sky:     { iconBg: 'bg-sky-400/10',     icon: 'text-sky-400',     glow: 'hover:shadow-sky-500/10'     },
  red:     { iconBg: 'bg-red-400/10',     icon: 'text-red-400',     glow: 'hover:shadow-red-500/10'     },
  violet:  { iconBg: 'bg-violet-400/10',  icon: 'text-violet-400',  glow: 'hover:shadow-violet-500/10'  },
};

function Card({ title, value, sub, icon: Icon, color, trend, delay }) {
  const c = COLORS[color];
  const isUp = trend >= 0;
  return (
    <div
      className={cn(
        'relative rounded-2xl p-5 border bg-[#0f1420] dark:bg-[#0f1420] light:bg-white',
        'border-white/5 dark:border-white/5 light:border-slate-200',
        'hover:border-emerald-500/20 transition-all duration-300 card-glow',
        'animate-slide-up opacity-0'
      )}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', c.iconBg)}>
          <Icon size={18} className={c.icon} />
        </div>
        {trend !== undefined && (
          <span className={cn(
            'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full',
            isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
          )}>
            {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-display font-bold text-white dark:text-white light:text-slate-900 tabular-nums">{value}</p>
      <p className="text-sm text-slate-500 mt-0.5">{title}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  );
}

export default function SummaryCards({ summary }) {
  const { balance, income, expenses, savingsRate } = summary;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card title="Total Balance"  value={formatCurrency(balance, true)}        sub="Net position"   icon={Wallet}      color="emerald" trend={8.2}              delay={0}   />
      <Card title="Total Income"   value={formatCurrency(income, true)}          sub="All sources"    icon={TrendingUp}  color="sky"     trend={12.5}             delay={100} />
      <Card title="Total Expenses" value={formatCurrency(expenses, true)}        sub="All categories" icon={TrendingDown} color="red"    trend={-3.1}             delay={200} />
      <Card title="Savings Rate"   value={`${savingsRate.toFixed(1)}%`}          sub="Of income"      icon={PiggyBank}   color="violet"  trend={savingsRate - 30} delay={300} />
    </div>
  );
}
