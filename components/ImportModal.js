'use client';

import { useState, useRef } from 'react';
import { useStore } from '@/lib/store';
import { parseCSVImport } from '@/lib/utils';
import { cn, formatCurrency } from '@/lib/utils';
import { X, Upload, FileText, AlertTriangle, CheckCircle, Download } from 'lucide-react';
import { CATEGORY_MAP } from '@/lib/data';

const SAMPLE_CSV = `date,description,amount,category,type
2026-04-01,Freelance Payment,15000,freelance,income
2026-04-02,Grocery Shopping,1200,food,expense
2026-04-03,Netflix Subscription,649,entertainment,expense`;

export default function ImportModal() {
  const { modal, closeModal, importTransactions } = useStore();
  const [stage,  setStage]  = useState('upload'); // upload | preview | done
  const [rows,   setRows]   = useState([]);
  const [errors, setErrors] = useState([]);
  const [drag,   setDrag]   = useState(false);
  const fileRef = useRef(null);

  if (modal?.type !== 'import') return null;

  function handleClose() { setStage('upload'); setRows([]); setErrors([]); closeModal(); }

  function processText(text) {
    const { rows: parsed, errors: errs } = parseCSVImport(text);
    setRows(parsed);
    setErrors(errs);
    setStage('preview');
  }

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => processText(e.target.result);
    reader.readAsText(file);
  }

  function handleDrop(e) {
    e.preventDefault(); setDrag(false);
    const file = e.dataTransfer.files[0];
    if (file?.type === 'text/csv' || file?.name?.endsWith('.csv')) handleFile(file);
  }

  function handleImport() {
    if (!rows.length) return;
    importTransactions(rows);
    setStage('done');
    setTimeout(handleClose, 1500);
  }

  function downloadSample() {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = Object.assign(document.createElement('a'), { href: url, download: 'sample_import.csv' });
    a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={handleClose}>
      <div className="bg-[#131926] dark:bg-[#131926] light:bg-white border border-white/10 dark:border-white/10 light:border-slate-200 w-full max-w-lg rounded-2xl shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <div>
            <h2 className="font-display font-bold text-base text-white dark:text-white light:text-slate-900">Import CSV</h2>
            <p className="text-xs text-slate-500 mt-0.5">Bulk import transactions from a CSV file</p>
          </div>
          <button onClick={handleClose} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/8 text-slate-400 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          {/* ── Stage: Upload ── */}
          {stage === 'upload' && (
            <div className="space-y-4">
              {/* Drop zone */}
              <div
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
                className={cn(
                  'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all',
                  drag
                    ? 'border-emerald-400/60 bg-emerald-400/5'
                    : 'border-white/10 hover:border-white/20 hover:bg-white/3'
                )}
              >
                <Upload size={28} className="mx-auto text-slate-500 mb-3" />
                <p className="text-sm font-medium text-slate-300 mb-1">Drop your CSV file here</p>
                <p className="text-xs text-slate-500">or click to browse · .csv files only</p>
                <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
              </div>

              {/* Expected format */}
              <div className="bg-white/3 rounded-xl p-4 border border-white/5">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                    <FileText size={12} /> Expected CSV format
                  </p>
                  <button onClick={downloadSample} className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
                    <Download size={11} /> Sample file
                  </button>
                </div>
                <pre className="text-xs text-slate-500 font-mono leading-relaxed overflow-x-auto">
                  {`date,description,amount,category,type\n2026-04-01,Salary,85000,salary,income\n2026-04-02,Grocery,1200,food,expense`}
                </pre>
                <p className="text-xs text-slate-600 mt-2">
                  Valid categories: food, transport, shopping, entertainment, health, utilities, salary, freelance, investment, rent
                </p>
              </div>
            </div>
          )}

          {/* ── Stage: Preview ── */}
          {stage === 'preview' && (
            <div className="space-y-4">
              {/* Error list */}
              {errors.length > 0 && (
                <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-4 space-y-1 max-h-32 overflow-y-auto">
                  <p className="text-xs font-medium text-amber-400 flex items-center gap-1.5 mb-2">
                    <AlertTriangle size={12} /> {errors.length} row{errors.length !== 1 ? 's' : ''} skipped
                  </p>
                  {errors.map((err, i) => (
                    <p key={i} className="text-xs text-amber-300/70">{err}</p>
                  ))}
                </div>
              )}

              {/* Success count */}
              {rows.length > 0 ? (
                <>
                  <div className="bg-emerald-500/8 border border-emerald-500/20 rounded-xl px-4 py-3 flex items-center gap-2">
                    <CheckCircle size={14} className="text-emerald-400" />
                    <p className="text-sm text-emerald-300">
                      <span className="font-bold">{rows.length}</span> valid transaction{rows.length !== 1 ? 's' : ''} ready to import
                    </p>
                  </div>
                  {/* Preview table */}
                  <div className="border border-white/5 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-white/5 sticky top-0">
                        <tr>
                          {['Date','Description','Amount','Type'].map(h => (
                            <th key={h} className="text-left px-3 py-2 text-slate-400 font-medium">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, i) => (
                          <tr key={i} className="border-t border-white/5 hover:bg-white/3">
                            <td className="px-3 py-2 text-slate-400 font-mono">{r.date}</td>
                            <td className="px-3 py-2 text-slate-300 truncate max-w-[140px]">{r.description}</td>
                            <td className={cn('px-3 py-2 font-mono font-bold', r.type === 'income' ? 'text-emerald-400' : 'text-red-400')}>
                              {r.type === 'income' ? '+' : '-'}{formatCurrency(r.amount, true)}
                            </td>
                            <td className="px-3 py-2">
                              <span className={cn('px-2 py-0.5 rounded-full text-xs border',
                                r.type === 'income' ? 'border-emerald-500/30 text-emerald-400' : 'border-slate-600/30 text-slate-400'
                              )}>
                                {r.type}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <AlertTriangle size={24} className="mx-auto mb-2 text-amber-400" />
                  <p className="text-sm">No valid rows found. Please check your file format.</p>
                </div>
              )}

              <button
                onClick={() => { setStage('upload'); setRows([]); setErrors([]); }}
                className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                ← Choose a different file
              </button>
            </div>
          )}

          {/* ── Stage: Done ── */}
          {stage === 'done' && (
            <div className="text-center py-8">
              <div className="w-14 h-14 bg-emerald-500/15 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <p className="text-base font-semibold text-white dark:text-white light:text-slate-900">Import complete!</p>
              <p className="text-sm text-slate-500 mt-1">{rows.length} transactions added</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {stage === 'preview' && rows.length > 0 && (
          <div className="flex gap-3 px-5 pb-5">
            <button onClick={handleClose} className="flex-1 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white border border-white/10 hover:border-white/20 transition-all">
              Cancel
            </button>
            <button
              onClick={handleImport}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-white transition-all flex items-center justify-center gap-2"
            >
              <Upload size={14} /> Import {rows.length} Row{rows.length !== 1 ? 's' : ''}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
