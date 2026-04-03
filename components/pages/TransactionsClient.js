'use client';

import { useState } from 'react';
import { useStore, useFilteredTransactions } from '@/lib/store';
import FiltersBar     from '@/components/FiltersBar';
import TransactionRow from '@/components/TransactionRow';
import { exportCSV, exportJSON, cn } from '@/lib/utils';
import {
  Plus, Download, FileJson, Upload, Trash2,
  CheckSquare, Square, RotateCcw, ChevronDown
} from 'lucide-react';

const PAGE_SIZE = 25;

export default function TransactionsClient() {
  const { role, openModal, selected, selectAll, clearSelection, transactions, resetToSeed, bulkDelete } = useStore();
  const filtered   = useFilteredTransactions();
  const isAdmin    = role === 'admin';
  const [page, setPage]         = useState(1);
  const [showExport, setShowExport] = useState(false);

  const visible   = filtered.slice(0, page * PAGE_SIZE);
  const hasMore   = filtered.length > visible.length;
  const allVisibleSelected = visible.length > 0 && visible.every(tx => selected.includes(tx.id));

  function toggleSelectAll() {
    if (allVisibleSelected) clearSelection();
    else selectAll(visible.map(tx => tx.id));
  }

  function handleBulkDelete() {
    if (!selected.length) return;
    openModal('bulkDelete', selected);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 animate-fade-in">
        <div>
          <h1 className="font-display font-bold text-2xl text-white dark:text-white light:text-slate-900">Transactions</h1>
          <p className="text-slate-500 text-sm mt-1">
            {filtered.length} of {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Export dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExport(v => !v)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/5 hover:border-white/10 transition-all"
            >
              <Download size={12} /> Export <ChevronDown size={10} className={cn('transition-transform', showExport && 'rotate-180')} />
            </button>
            {showExport && (
              <div className="absolute right-0 top-full mt-1 bg-[#1a2235] border border-white/10 rounded-xl overflow-hidden shadow-xl z-20 w-36">
                <button onClick={() => { exportCSV(filtered); setShowExport(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white transition-colors">
                  <Download size={12} /> Export CSV
                </button>
                <button onClick={() => { exportJSON(filtered); setShowExport(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-slate-300 hover:bg-white/5 hover:text-white transition-colors">
                  <FileJson size={12} /> Export JSON
                </button>
              </div>
            )}
          </div>

          {isAdmin && (
            <>
              <button
                onClick={() => openModal('import')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/5 hover:border-white/10 transition-all"
              >
                <Upload size={12} /> Import CSV
              </button>
              <button
                onClick={() => { if (window.confirm('Reset all data to sample transactions?')) resetToSeed(); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-amber-400 bg-white/5 hover:bg-amber-500/8 border border-white/5 hover:border-amber-500/20 transition-all"
                title="Reset to sample data"
              >
                <RotateCcw size={12} />
              </button>
              <button
                onClick={() => openModal('add')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20 transition-all"
              >
                <Plus size={12} /> Add Transaction
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 p-5 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards' }}>
        <FiltersBar resultCount={filtered.length} />
      </div>

      {/* Bulk action bar */}
      {isAdmin && selected.length > 0 && (
        <div className="flex items-center justify-between bg-emerald-500/8 border border-emerald-500/20 rounded-2xl px-4 py-3 animate-slide-up">
          <p className="text-sm text-emerald-300 font-medium">
            {selected.length} transaction{selected.length !== 1 ? 's' : ''} selected
          </p>
          <div className="flex items-center gap-2">
            <button onClick={clearSelection} className="text-xs text-slate-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5">
              Deselect all
            </button>
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 transition-all px-3 py-1.5 rounded-lg"
            >
              <Trash2 size={12} /> Delete {selected.length}
            </button>
          </div>
        </div>
      )}

      {/* Transaction list */}
      <div className="bg-[#0f1420] dark:bg-[#0f1420] light:bg-white rounded-2xl border border-white/5 dark:border-white/5 light:border-slate-200 animate-slide-up opacity-0 delay-100" style={{ animationFillMode: 'forwards' }}>

        {/* List header */}
        {visible.length > 0 && isAdmin && (
          <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 dark:border-white/5 light:border-slate-100">
            <button onClick={toggleSelectAll} className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-300 transition-colors">
              {allVisibleSelected
                ? <CheckSquare size={15} className="text-emerald-400" />
                : <Square      size={15} />
              }
              {allVisibleSelected ? 'Deselect all' : 'Select all'}
            </button>
            <span className="text-slate-700 text-xs">|</span>
            <span className="text-xs text-slate-600">{visible.length} shown</span>
          </div>
        )}

        {visible.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-sm font-medium text-slate-400 mb-1">No transactions found</p>
            <p className="text-xs text-slate-600 mb-4">Try adjusting your filters</p>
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
          <div className="p-2 space-y-0.5">
            {visible.map(tx => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                onEdit={t => openModal('edit', t)}
                selectable={isAdmin}
              />
            ))}
          </div>
        )}

        {hasMore && (
          <div className="p-4 text-center border-t border-white/5">
            <button
              onClick={() => setPage(p => p + 1)}
              className="px-6 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/8 border border-white/5 hover:border-white/10 transition-all"
            >
              Load more ({filtered.length - visible.length} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
