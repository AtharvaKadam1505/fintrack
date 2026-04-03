'use client';

import { useStore } from '@/lib/store';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { Edit2, Trash2 } from 'lucide-react';

export default function TransactionRow({ transaction: tx, onEdit, compact = false, selectable = false }) {
  const { role, deleteTransaction, selected, toggleSelect } = useStore();
  const isAdmin    = role === 'admin';
  const isIncome   = tx.type === 'income';
  const isSelected = selected.includes(tx.id);
  const cat        = tx.categoryData;

  function handleDelete() {
    if (window.confirm(`Delete "${tx.description}"?`)) deleteTransaction(tx.id);
  }

  /* ── Compact (dashboard recent list) ── */
  if (compact) {
    return (
      <div className="flex items-center gap-3 py-3 border-b border-white/5 dark:border-white/5 light:border-slate-100 last:border-0 hover:bg-white/2 transition-colors group">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{ background: (cat?.color ?? '#6b7280') + '18' }}>
          {cat?.icon ?? '\u{1F4B3}'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white dark:text-white light:text-slate-900 truncate">{tx.description}</p>
          <p className="text-xs text-slate-500">{cat?.label} \u00b7 {formatDate(tx.date, 'dd MMM')}</p>
        </div>
        <span className={cn('text-sm font-mono font-bold flex-shrink-0', isIncome ? 'text-emerald-400' : 'text-red-400')}>
          {isIncome ? '+' : '\u2212'}{formatCurrency(tx.amount, true)}
        </span>
      </div>
    );
  }

  /* ── Full row (transactions page) ── */
  return (
    <div className={cn(
      'group flex items-center gap-3 py-3 px-3 rounded-xl transition-all duration-150 border',
      isSelected
        ? 'bg-emerald-500/5 border-emerald-500/20'
        : 'border-transparent hover:bg-white/3 dark:hover:bg-white/3 light:hover:bg-slate-50 hover:border-white/5'
    )}>
      {/* Checkbox */}
      {selectable && (
        <button
          onClick={() => toggleSelect(tx.id)}
          className={cn(
            'w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all',
            isSelected ? 'bg-emerald-500 border-emerald-500' : 'border-white/20 group-hover:border-white/40'
          )}
        >
          {isSelected && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      )}

      {/* Icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ background: (cat?.color ?? '#6b7280') + '18', border: `1px solid ${(cat?.color ?? '#6b7280')}25` }}
      >
        {cat?.icon ?? '\u{1F4B3}'}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-medium text-white dark:text-white light:text-slate-900 truncate max-w-[200px]">
            {tx.description}
          </span>
          <span className={cn(
            'text-xs px-1.5 py-0.5 rounded-full border flex-shrink-0',
            isIncome ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/8' : 'border-slate-600/30 text-slate-400 bg-slate-500/8'
          )}>
            {isIncome ? 'Income' : 'Expense'}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          {cat?.label ?? tx.category} \u00b7 {formatDate(tx.date)}
          {tx.notes && <span className="text-slate-600"> \u00b7 {tx.notes}</span>}
        </p>
      </div>

      {/* Amount */}
      <span className={cn('text-sm font-mono font-bold flex-shrink-0',
        isIncome ? 'text-emerald-400' : 'text-slate-200 dark:text-slate-200 light:text-slate-800'
      )}>
        {isIncome ? '+' : '\u2212'}{formatCurrency(tx.amount)}
      </span>

      {/* Admin hover actions */}
      {isAdmin && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit?.(tx)}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-sky-500/10 text-slate-500 hover:text-sky-400 transition-colors"
            title="Edit"
          >
            <Edit2 size={12} />
          </button>
          <button
            onClick={handleDelete}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
