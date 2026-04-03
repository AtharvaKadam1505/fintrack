'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import Sidebar from './Sidebar';
import TransactionModal from './TransactionModal';
import ImportModal from './ImportModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import ToastContainer from './Toast';

export default function AppShell({ children }) {
  const darkMode = useStore(s => s.darkMode);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark',  darkMode);
    root.classList.toggle('light', !darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-[#0a0d14] dark:bg-[#0a0d14] light:bg-slate-50 text-white dark:text-white light:text-slate-900 flex transition-colors duration-300">
      <Sidebar />
      <main className="flex-1 lg:ml-64 min-h-screen pt-14 lg:pt-0">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      {/* Modals */}
      <TransactionModal />
      <ImportModal />
      <DeleteConfirmModal />
      {/* Toasts */}
      <ToastContainer />
    </div>
  );
}
