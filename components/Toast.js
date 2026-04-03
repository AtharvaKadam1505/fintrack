'use client';

import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';

function Toast({ id, message, variant }) {
  const removeToast = useStore(s => s.removeToast);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  function dismiss() {
    setVisible(false);
    setTimeout(() => removeToast(id), 300);
  }

  const styles = {
    success: { bg: 'bg-emerald-500/15 border-emerald-500/30', icon: <CheckCircle size={15} className="text-emerald-400 flex-shrink-0" />, text: 'text-emerald-300' },
    error:   { bg: 'bg-red-500/15    border-red-500/30',      icon: <XCircle     size={15} className="text-red-400    flex-shrink-0" />, text: 'text-red-300'     },
    info:    { bg: 'bg-sky-500/15    border-sky-500/30',       icon: <Info        size={15} className="text-sky-400    flex-shrink-0" />, text: 'text-sky-300'     },
  };
  const s = styles[variant] ?? styles.info;

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-sm',
        'transition-all duration-300',
        s.bg,
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      )}
    >
      {s.icon}
      <span className={cn('text-sm font-medium flex-1', s.text)}>{message}</span>
      <button onClick={dismiss} className="text-slate-500 hover:text-white transition-colors ml-1">
        <X size={13} />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const toasts = useStore(s => s.toasts);
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-80 max-w-[calc(100vw-2.5rem)]">
      {toasts.map(t => <Toast key={t.id} {...t} />)}
    </div>
  );
}
