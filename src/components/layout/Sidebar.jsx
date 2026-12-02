// src/components/layout/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, CreditCard, Puzzle, BarChart3, X } from 'lucide-react';
import adminLogo from '../../assets/admin.png';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/businesses', label: 'Businesses', icon: Building2 },
  { to: '/subscriptions', label: 'POS Subscriptions', icon: CreditCard },
  { to: '/modules', label: 'Advanced Subscriptions', icon: Puzzle },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function Sidebar({ onClose }) {
  return (
    <aside className="w-72 lg:w-64 shrink-0 bg-[var(--color-navy-950)] text-white flex flex-col h-screen sticky top-0">
      <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          {/* admin.png has transparent padding around the rounded icon, so scale it up to crop it */}
          <div className="w-10 h-10 overflow-hidden rounded-xl">
            <img src={adminLogo} alt="Avyon Admin" className="w-full h-full object-cover scale-[1.55]" />
          </div>
          <div className="leading-tight">
            <p className="font-semibold text-[15px] tracking-tight">Avyon</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-brand-400)] font-semibold">Admin</p>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white p-2 -mr-2" aria-label="Close menu">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">Manage</p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-white/10 text-white font-medium'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[var(--color-brand-400)]" />}
                <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[var(--color-brand-400)]' : ''}`} strokeWidth={1.8} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-[11px] leading-relaxed text-white/40">
          Billing is manual. Payments are recorded by you, not collected by this panel.
        </p>
      </div>
    </aside>
  );
}
