// src/components/ui/Input.jsx
import React from 'react';

export default function Input({ label, error, icon: Icon, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">{label}</label>}
      <div className="relative">
        {Icon && <Icon className="w-4 h-4 text-[var(--color-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />}
        <input
          {...props}
          className={`w-full h-10 ${Icon ? 'pl-9' : 'pl-3'} pr-3 rounded-lg border text-sm bg-white text-[var(--color-text)] placeholder:text-slate-400 ${
            error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)]'
          }`}
        />
      </div>
      {error && <p className="text-xs text-[var(--color-danger)] mt-1">{error}</p>}
    </div>
  );
}
