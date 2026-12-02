// src/components/ui/Select.jsx
import React from 'react';

export default function Select({ label, options, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-medium text-[var(--color-text-muted)] mb-1.5">{label}</label>}
      <select
        {...props}
        className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)] text-sm bg-white text-[var(--color-text)]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
