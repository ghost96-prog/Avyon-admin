// src/components/ui/States.jsx
//
// Three small shared states: a loading skeleton, an empty-data message,
// and an error message — used identically across every list/detail
// screen so the visual language of "loading / nothing here / went wrong"
// stays consistent app-wide.

import React from 'react';
import { Inbox, CircleAlert } from 'lucide-react';

export function Skeleton({ rows = 4, className = '' }) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 bg-[var(--color-neutral-bg)] rounded-xl animate-pulse" />
      ))}
    </div>
  );
}

export function EmptyState({ title, message, action, icon: Icon = Inbox }) {
  return (
    <div className="text-center py-12 px-4">
      <div className="w-12 h-12 rounded-2xl bg-[var(--color-neutral-bg)] flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6 text-[var(--color-text-muted)]" strokeWidth={1.6} />
      </div>
      <p className="text-sm font-semibold text-[var(--color-text)]">{title}</p>
      {message && <p className="text-xs text-[var(--color-text-muted)] mt-1 max-w-sm mx-auto">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="w-12 h-12 rounded-2xl bg-[var(--color-danger-bg)] flex items-center justify-center mx-auto mb-3">
        <CircleAlert className="w-6 h-6 text-[var(--color-danger)]" strokeWidth={1.6} />
      </div>
      <p className="text-sm font-semibold text-[var(--color-text)]">Something went wrong</p>
      <p className="text-xs text-[var(--color-text-muted)] mt-1">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 h-9 px-4 rounded-lg text-xs font-semibold bg-[var(--color-navy-900)] text-white hover:bg-[var(--color-navy-800)] transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
