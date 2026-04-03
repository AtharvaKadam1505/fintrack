'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, ArrowLeftRight, Lightbulb,
  TrendingUp, Shield, Eye, Moon, Sun,
  Menu, X, ChevronDown,
} from 'lucide-react';

const NAV = [
  { href: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight   },
  { href: '/insights',     label: 'Insights',     icon: Lightbulb        },
];

export default function Sidebar() {
  const pathname   = usePathname();
  const { role, setRole, darkMode, toggleDarkMode } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleOpen,   setRoleOpen]   = useState(false);
  const isAdmin = role === 'admin';

  const NavLinks = ({ onClick }) => (
    <>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onClick}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
              active
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            )}
          >
            <Icon size={18} className={active ? 'text-emerald-400' : ''} />
            {label}
            {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          </Link>
        );
      })}
    </>
  );

  const RoleSwitcher = () => (
    <div className="relative">
      <button
        onClick={() => setRoleOpen(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 text-sm hover:bg-white/8 transition-all"
      >
        <div className="flex items-center gap-2">
          {isAdmin
            ? <Shield size={14} className="text-amber-400" />
            : <Eye    size={14} className="text-sky-400"   />}
          <span className={isAdmin ? 'text-amber-400' : 'text-sky-400'}>
            {isAdmin ? 'Admin' : 'Viewer'}
          </span>
        </div>
        <ChevronDown size={13} className={cn('transition-transform', roleOpen && 'rotate-180')} />
      </button>

      {roleOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-1 bg-[#1a2235] rounded-xl border border-white/10 overflow-hidden shadow-xl z-50">
          {['viewer', 'admin'].map(r => (
            <button
              key={r}
              onClick={() => { setRole(r); setRoleOpen(false); }}
              className={cn(
                'w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-white/5 transition-colors',
                role === r ? 'text-emerald-400' : 'text-slate-400'
              )}
            >
              {r === 'admin'
                ? <Shield size={13} className="text-amber-400" />
                : <Eye    size={13} className="text-sky-400"   />}
              <span className="capitalize">{r}</span>
              {role === r && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* ── Desktop sidebar ─────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0f1420] border-r border-white/5 fixed h-full z-30">
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center">
              <TrendingUp size={15} className="text-white" />
            </div>
            <span className="font-display font-bold text-lg gradient-text">FinTrack</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          <NavLinks />
        </nav>

        {/* Bottom controls */}
        <div className="p-4 space-y-2 border-t border-white/5">
          <RoleSwitcher />
          <button
            onClick={toggleDarkMode}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 text-sm text-slate-400 hover:bg-white/8 transition-all"
          >
            {darkMode
              ? <Sun  size={14} className="text-amber-400"  />
              : <Moon size={14} className="text-indigo-400" />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>

      {/* ── Mobile top bar ───────────────────── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-[#0f1420]/95 backdrop-blur border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center">
            <TrendingUp size={13} className="text-white" />
          </div>
          <span className="font-display font-bold gradient-text">FinTrack</span>
        </div>
        <button onClick={() => setMobileOpen(v => !v)} className="p-2 rounded-lg hover:bg-white/5">
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ── Mobile drawer ───────────────────── */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <div
            className="absolute top-14 left-0 right-0 bg-[#0f1420] border-b border-white/5 p-4 space-y-2"
            onClick={e => e.stopPropagation()}
          >
            <NavLinks onClick={() => setMobileOpen(false)} />
            <div className="border-t border-white/5 pt-2 space-y-2">
              <RoleSwitcher />
              <button
                onClick={toggleDarkMode}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 text-sm text-slate-400"
              >
                {darkMode ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} className="text-indigo-400" />}
                {darkMode ? 'Light Mode' : 'Dark Mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
