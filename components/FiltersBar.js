'use client';

import { useStore } from '@/lib/store';
import { CATEGORIES } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Search, X, ChevronUp, ChevronDown, SlidersHorizontal } from 'lucide-react';

const SELECT = 'bg-white/5 dark:bg-white/5 light:bg-slate-100 border border-white/10 dark:border-white/10 light:border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-300 dark:text-slate-300 light:text-slate-700 focus:outline-none focus:border-emerald-500/40 transition-all cursor-pointer';

function SortBtn({ field, label }) {
  const { filters, setFilter } = useStore();
  const active = filters.sortBy === field;
  function toggle() {
    if (active) setFilter('sortDir', filters.sortDir === 'desc' ? 'asc' : 'desc');
    else { setFilter('sortBy', field); setFilter('sortDir', 'desc'); }
  }
  return (
    <button
      onClick={toggle}
      className={cn(
        'flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium border transition-all',
        active
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          : 'bg-white/5 border-white/5 text-slate-500 hover:text-slate-300 hover:border-white/10'
      )}
    >
      {label}
      {active && (filters.sortDir === 'desc' ? <ChevronDown size={11} /> : <ChevronUp size={11} />)}
    </button>
  );
}

export default function FiltersBar({ resultCount }) {
  const { filters, setFilter, resetFilters } = useStore();

  const hasActive = filters.search || filters.type !== 'all' || filters.category !== 'all' || filters.dateFrom || filters.dateTo;

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
        <input
          className="w-full bg-white/5 dark:bg-white/5 light:bg-slate-100 border border-white/10 dark:border-white/10 light:border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm text-white dark:text-white light:text-slate-900 placeholder-slate-600 focus:outline-none focus:border-emerald-500/40 transition-all"
          placeholder="Search transactions…"
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
        />
        {filters.search && (
          <button
            onClick={() => setFilter('search', '')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2 items-center">
        <select className={SELECT} value={filters.type} onChange={e => setFilter('type', e.target.value)}>
          <option value="all"     className="bg-[#131926]">All Types</option>
          <option value="income"  className="bg-[#131926]">Income</option>
          <option value="expense" className="bg-[#131926]">Expense</option>
        </select>

        <select className={SELECT} value={filters.category} onChange={e => setFilter('category', e.target.value)}>
          <option value="all" className="bg-[#131926]">All Categories</option>
          {CATEGORIES.map(cat => (
            <option key={cat.id} value={cat.id} className="bg-[#131926]">
              {cat.icon} {cat.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          className={cn(SELECT, 'text-xs')}
          value={filters.dateFrom}
          onChange={e => setFilter('dateFrom', e.target.value)}
        />
        <input
          type="date"
          className={cn(SELECT, 'text-xs')}
          value={filters.dateTo}
          onChange={e => setFilter('dateTo', e.target.value)}
        />

        {hasActive && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-red-400 hover:text-red-300 bg-red-500/8 border border-red-500/20 hover:bg-red-500/12 transition-all"
          >
            <X size={11} /> Clear
          </button>
        )}

        <span className="ml-auto text-xs text-slate-500">{resultCount} result{resultCount !== 1 ? 's' : ''}</span>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="flex items-center gap-1 text-xs text-slate-600">
          <SlidersHorizontal size={11} /> Sort:
        </span>
        <SortBtn field="date"        label="Date"   />
        <SortBtn field="amount"      label="Amount" />
        <SortBtn field="description" label="Name"   />
      </div>
    </div>
  );
}
