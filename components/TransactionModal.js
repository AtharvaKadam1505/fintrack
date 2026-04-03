'use client';

import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { CATEGORIES } from '@/lib/data';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { X, Check, TrendingUp, TrendingDown } from 'lucide-react';

const today = () => new Date().toISOString().split('T')[0];
const BLANK = { date: '', description: '', amount: '', category: 'food', type: 'expense', notes: '' };

export default function TransactionModal() {
  const { modal, closeModal, addTransaction, updateTransaction } = useStore();
  const [form,   setForm]   = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const descRef = useRef(null);
  const isEdit = modal?.type === 'edit';

  useEffect(() => {
    if (!modal) return;
    if (isEdit && modal.data) {
      const { date, description, amount, category, type, notes = '' } = modal.data;
      setForm({ date, description, amount: String(amount), category, type, notes });
    } else {
      setForm({ ...BLANK, date: today() });
    }
    setErrors({});
    setTimeout(() => descRef.current?.focus(), 80);
  }, [modal]);

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [closeModal]);

  if (!modal || (modal.type !== 'add' && modal.type !== 'edit')) return null;

  const setField = (key, value) => {
    setForm(f => ({ ...f, [key]: value }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: undefined }));
  };

  function validate() {
    const e = {};
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.amount || isNaN(+form.amount) || +form.amount <= 0) e.amount = 'Enter a valid positive amount';
    if (!form.date) e.date = 'Date is required';
    return e;
  }

  async function handleSubmit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 120));
    if (isEdit) updateTransaction(modal.data.id, form);
    else addTransaction(form);
    setSaving(false);
    closeModal();
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target.tagName !== 'TEXTAREA') {
      e.preventDefault(); handleSubmit();
    }
  }

  const selectedCat = CATEGORIES.find(c => c.id === form.category);
  const amountNum   = parseFloat(form.amount) || 0;
  const iCls = 'w-full bg-white/5 dark:bg-white/5 light:bg-slate-50 border border-white/10 dark:border-white/10 light:border-slate-200 rounded-xl px-3 py-2.5 text-sm text-white dark:text-white light:text-slate-900 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 focus:border-emerald-500/50 transition-all';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={closeModal}
    >
      <div
        className="bg-[#131926] dark:bg-[#131926] light:bg-white border border-white/10 dark:border-white/10 light:border-slate-200 w-full sm:max-w-lg shadow-2xl rounded-t-3xl sm:rounded-2xl animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-4 border-b border-white/5 dark:border-white/5 light:border-slate-100">
          <div>
            <h2 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900">
              {isEdit ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isEdit ? 'Update the details below' : 'Record income or an expense'}
            </p>
          </div>
          <button onClick={closeModal} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/8 text-slate-400 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Live preview strip */}
        {amountNum > 0 && (
          <div className={cn(
            'mx-5 mt-4 px-4 py-3 rounded-xl border flex items-center gap-3',
            form.type === 'income' ? 'bg-emerald-500/8 border-emerald-500/20' : 'bg-red-500/8 border-red-500/20'
          )}>
            <span className="text-xl leading-none">{selectedCat?.icon ?? '\u{1F4B3}'}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {form.description || 'Untitled transaction'}
              </p>
              <p className="text-xs text-slate-500">
                {selectedCat?.label} {'\u00b7'} {form.date ? formatDate(form.date, 'dd MMM yyyy') : '\u2014'}
              </p>
            </div>
            <span className={cn('text-base font-mono font-bold flex-shrink-0',
              form.type === 'income' ? 'text-emerald-400' : 'text-red-400'
            )}>
              {form.type === 'income' ? '+' : '\u2212'}{formatCurrency(amountNum, true)}
            </span>
          </div>
        )}

        {/* Form body */}
        <div className="p-5 space-y-4">
          {/* Type toggle */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'income',  label: '\u2191 Income',  Icon: TrendingUp,   active: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400' },
              { value: 'expense', label: '\u2193 Expense', Icon: TrendingDown, active: 'bg-red-500/15 border-red-500/40 text-red-400'             },
            ].map(({ value, label, Icon, active }) => (
              <button
                key={value}
                type="button"
                onClick={() => setField('type', value)}
                className={cn(
                  'flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border transition-all',
                  form.type === value ? active : 'bg-white/5 border-white/10 text-slate-500 hover:text-slate-300 hover:border-white/20'
                )}
              >
                <Icon size={14} />{label}
              </button>
            ))}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Description <span className="text-red-400">*</span>
            </label>
            <input
              ref={descRef}
              className={cn(iCls, errors.description && 'border-red-500/60')}
              placeholder="e.g. Monthly Salary, Swiggy Dinner..."
              value={form.description}
              onChange={e => setField('description', e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={100}
            />
            {errors.description
              ? <p className="text-xs text-red-400 mt-1">{errors.description}</p>
              : <p className="text-xs text-slate-600 mt-1 text-right">{form.description.length}/100</p>
            }
          </div>

          {/* Amount + Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Amount (\u20b9) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">\u20b9</span>
                <input
                  type="number" min="0" step="1"
                  className={cn(iCls, 'pl-7 font-mono', errors.amount && 'border-red-500/60')}
                  placeholder="0"
                  value={form.amount}
                  onChange={e => setField('amount', e.target.value)}
                  onKeyDown={onKeyDown}
                />
              </div>
              {errors.amount && <p className="text-xs text-red-400 mt-1">{errors.amount}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Date <span className="text-red-400">*</span>
              </label>
              <input
                type="date"
                className={cn(iCls, errors.date && 'border-red-500/60')}
                value={form.date}
                onChange={e => setField('date', e.target.value)}
                onKeyDown={onKeyDown}
              />
              {errors.date && <p className="text-xs text-red-400 mt-1">{errors.date}</p>}
            </div>
          </div>

          {/* Category grid */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
            <div className="grid grid-cols-5 gap-1.5">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setField('category', cat.id)}
                  title={cat.label}
                  className={cn(
                    'flex flex-col items-center gap-1 py-2 rounded-xl border text-xs transition-all',
                    form.category === cat.id
                      ? 'text-white'
                      : 'bg-white/3 border-white/8 text-slate-500 hover:bg-white/6 hover:text-slate-300'
                  )}
                  style={form.category === cat.id
                    ? { background: cat.color + '20', borderColor: cat.color + '55' }
                    : {}
                  }
                >
                  <span className="text-base leading-none">{cat.icon}</span>
                  <span className="leading-none truncate w-full text-center px-0.5" style={{ fontSize: '9px' }}>
                    {cat.label.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Notes <span className="text-slate-600 font-normal">(optional)</span>
            </label>
            <textarea
              rows={2}
              className={cn(iCls, 'resize-none')}
              placeholder="Any additional notes..."
              value={form.notes}
              onChange={e => setField('notes', e.target.value)}
              maxLength={200}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-5 pb-6">
          <button
            type="button"
            onClick={closeModal}
            className="flex-1 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className={cn(
              'flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all',
              saving
                ? 'bg-emerald-700 text-white/70 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-white shadow-lg shadow-emerald-500/20'
            )}
          >
            {saving
              ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Check size={15} />
            }
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  );
}
