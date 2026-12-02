// src/components/ui/StatCard.jsx
import React from 'react';
import Card from './Card';

const TONES = {
  neutral: { value: 'text-[var(--color-text)]', chip: 'bg-[var(--color-neutral-bg)] text-[var(--color-navy-700)]' },
  brand: { value: 'text-[var(--color-text)]', chip: 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)]' },
  success: { value: 'text-[var(--color-success)]', chip: 'bg-[var(--color-success-bg)] text-[var(--color-success)]' },
  warning: { value: 'text-[var(--color-warning)]', chip: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]' },
  danger: { value: 'text-[var(--color-danger)]', chip: 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]' },
};

/**
 * `icon` may be a lucide component (preferred: icon={Users}) or an already-rendered element.
 * `onClick` / `to` are optional: when given the whole card is a link-style button.
 */
export default function StatCard({ label, value, sublabel, tone = 'neutral', icon: Icon, onClick }) {
  const t = TONES[tone] || TONES.neutral;
  const rendered = Icon
    ? React.isValidElement(Icon)
      ? Icon
      : <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} />
    : null;

  const body = (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-[var(--color-text-muted)] tracking-wide">{label}</p>
        <p className={`text-[26px] leading-8 font-semibold mt-1.5 tabular tracking-tight ${t.value}`}>{value}</p>
        {sublabel && <p className="text-xs text-[var(--color-text-muted)] mt-1 truncate">{sublabel}</p>}
      </div>
      {rendered && (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${t.chip}`}>{rendered}</div>
      )}
    </div>
  );

  return onClick ? (
    <button type="button" onClick={onClick} className="text-left w-full">
      <Card hover>{body}</Card>
    </button>
  ) : (
    <Card>{body}</Card>
  );
}
