'use client';

import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Trash2, X } from 'lucide-react';

export default function DeleteConfirmModal() {
  const { modal, closeModal, bulkDelete, clearSelection } = useStore();

  if (modal?.type !== 'bulkDelete') return null;

  const ids = modal.data ?? [];

  function handleConfirm() {
    bulkDelete(ids);
    clearSelection();
    closeModal();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={closeModal}>
      <div
        className="bg-[#131926] dark:bg-[#131926] light:bg-white border border-white/10 dark:border-white/10 light:border-slate-200 w-full max-w-sm rounded-2xl shadow-2xl animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          <div className="w-12 h-12 bg-red-500/15 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={22} className="text-red-400" />
          </div>
          <h2 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900 mb-2">
            Delete {ids.length} Transaction{ids.length !== 1 ? 's' : ''}?
          </h2>
          <p className="text-sm text-slate-400">
            This will permanently remove the selected transaction{ids.length !== 1 ? 's' : ''}. This action cannot be undone.
          </p>
        </div>
        <div className="flex gap-3 px-5 pb-5">
          <button onClick={closeModal} className="flex-1 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-400 text-white transition-all flex items-center justify-center gap-2"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
