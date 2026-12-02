// src/components/layout/Topbar.jsx
import React, { useState } from 'react';
import { Menu, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Topbar({ title, onMenuClick }) {
  const { firebaseUser, adminRole, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const initial = (firebaseUser?.email || '?')[0].toUpperCase();

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <header className="h-16 bg-[var(--color-surface)]/90 backdrop-blur border-b border-[var(--color-border)] flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-[var(--color-neutral-bg)] transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5 text-[var(--color-text)]" />
        </button>
        <div className="min-w-0">
          <h1 className="text-[15px] font-semibold text-[var(--color-text)] truncate leading-tight">{title}</h1>
          <p className="text-[11px] text-[var(--color-text-muted)] hidden sm:block leading-tight">{today}</p>
        </div>
      </div>

      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2.5 pl-2 pr-2.5 py-1.5 rounded-xl hover:bg-[var(--color-neutral-bg)] transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-navy-800)] to-[var(--color-brand-600)] text-white flex items-center justify-center text-xs font-semibold">
            {initial}
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-medium text-[var(--color-text)] leading-tight max-w-[160px] truncate">{firebaseUser?.email}</p>
            <p className="text-[11px] text-[var(--color-text-muted)] capitalize leading-tight">{adminRole}</p>
          </div>
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 mt-2 w-48 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-[var(--shadow-pop)] py-1.5 z-20">
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 text-left px-3.5 py-2 text-sm text-[var(--color-text)] hover:bg-[var(--color-neutral-bg)] transition-colors"
              >
                <LogOut className="w-4 h-4 text-[var(--color-text-muted)]" /> Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
