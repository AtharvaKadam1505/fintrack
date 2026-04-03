'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { INITIAL_TRANSACTIONS, CATEGORY_MAP } from './data';

/* ── ID generator (timestamp-based so it survives page reloads) ── */
const genId = () => `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

/* ── Hydrate categoryData from stored transactions ── */
function hydrate(tx) {
  return { ...tx, amount: +tx.amount, categoryData: CATEGORY_MAP[tx.category] ?? null };
}

export const useStore = create(
  persist(
    (set, get) => ({

      /* ── Role ─────────────────────────────────────── */
      role: 'admin',          // default admin so new users can add transactions immediately
      setRole: (role) => set({ role }),

      /* ── Theme ───────────────────────────────────── */
      darkMode: true,
      toggleDarkMode: () => set(s => ({ darkMode: !s.darkMode })),

      /* ── Transactions ────────────────────────────── */
      transactions: INITIAL_TRANSACTIONS,

      addTransaction(tx) {
        const newTx = hydrate({ ...tx, id: genId() });
        set(s => ({ transactions: [newTx, ...s.transactions] }));
        get().addToast(`Added "${tx.description}"`, 'success');
        return newTx;
      },

      updateTransaction(id, updates) {
        set(s => ({
          transactions: s.transactions.map(t =>
            t.id === id ? hydrate({ ...t, ...updates }) : t
          ),
        }));
        get().addToast('Transaction updated', 'success');
      },

      deleteTransaction(id) {
        const tx = get().transactions.find(t => t.id === id);
        set(s => ({ transactions: s.transactions.filter(t => t.id !== id) }));
        get().addToast(`Deleted "${tx?.description ?? 'transaction'}"`, 'error');
      },

      bulkDelete(ids) {
        const idSet = new Set(ids);
        set(s => ({ transactions: s.transactions.filter(t => !idSet.has(t.id)) }));
        get().addToast(`Deleted ${ids.length} transaction${ids.length !== 1 ? 's' : ''}`, 'error');
      },

      importTransactions(rows) {
        // rows: array of plain objects with { date, description, amount, category, type }
        const imported = rows.map(r => hydrate({ ...r, id: genId() }));
        set(s => ({ transactions: [...imported, ...s.transactions] }));
        get().addToast(`Imported ${imported.length} transaction${imported.length !== 1 ? 's' : ''}`, 'success');
      },

      resetToSeed() {
        set({ transactions: INITIAL_TRANSACTIONS });
        get().addToast('Data reset to sample transactions', 'info');
      },

      /* ── Filters ─────────────────────────────────── */
      filters: {
        search: '',
        type: 'all',
        category: 'all',
        dateFrom: '',
        dateTo: '',
        sortBy: 'date',
        sortDir: 'desc',
      },
      setFilter: (key, value) =>
        set(s => ({ filters: { ...s.filters, [key]: value } })),
      resetFilters: () =>
        set({
          filters: {
            search: '', type: 'all', category: 'all',
            dateFrom: '', dateTo: '', sortBy: 'date', sortDir: 'desc',
          },
        }),

      /* ── Selection (for bulk ops) ────────────────── */
      selected: [],
      toggleSelect: (id) =>
        set(s => ({
          selected: s.selected.includes(id)
            ? s.selected.filter(x => x !== id)
            : [...s.selected, id],
        })),
      selectAll: (ids) => set({ selected: ids }),
      clearSelection: () => set({ selected: [] }),

      /* ── Modal ───────────────────────────────────── */
      modal: null,
      openModal:  (type, data = null) => set({ modal: { type, data } }),
      closeModal: () => set({ modal: null }),

      /* ── Toast notifications ─────────────────────── */
      toasts: [],
      addToast(message, variant = 'success') {
        const id = genId();
        set(s => ({ toasts: [...s.toasts, { id, message, variant }] }));
        setTimeout(() => {
          set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
        }, 3500);
      },
      removeToast(id) {
        set(s => ({ toasts: s.toasts.filter(t => t.id !== id) }));
      },
    }),
    {
      name: 'fintrack-v2',
      storage: createJSONStorage(() => localStorage),
      // Only persist these keys; toasts/modal/selected are ephemeral
      partialState: (s) => ({
        transactions: s.transactions,
        role:         s.role,
        darkMode:     s.darkMode,
      }),
      // Re-hydrate categoryData after loading from localStorage
      onRehydrateStorage: () => (state) => {
        if (state?.transactions) {
          state.transactions = state.transactions.map(hydrate);
        }
      },
    }
  )
);

/* ── Derived: filtered + sorted list ─────────────── */
export function useFilteredTransactions() {
  const { transactions, filters } = useStore();
  let list = [...transactions];

  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(
      t => t.description.toLowerCase().includes(q) ||
           (t.categoryData?.label ?? t.category).toLowerCase().includes(q) ||
           t.amount.toString().includes(q)
    );
  }
  if (filters.type     !== 'all') list = list.filter(t => t.type     === filters.type);
  if (filters.category !== 'all') list = list.filter(t => t.category === filters.category);
  if (filters.dateFrom) list = list.filter(t => t.date >= filters.dateFrom);
  if (filters.dateTo)   list = list.filter(t => t.date <= filters.dateTo);

  list.sort((a, b) => {
    const dir = filters.sortDir === 'desc' ? -1 : 1;
    if (filters.sortBy === 'amount')      return (a.amount      - b.amount)                           * dir;
    if (filters.sortBy === 'description') return  a.description.localeCompare(b.description)          * dir;
    return                                         a.date.localeCompare(b.date)                        * dir;
  });

  return list;
}
