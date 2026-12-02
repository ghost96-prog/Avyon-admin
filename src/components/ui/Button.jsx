// src/components/ui/Button.jsx
import React from 'react';

const VARIANTS = {
  primary: 'bg-[var(--color-brand-600)] text-white hover:bg-[var(--color-brand-700)] shadow-sm',
  dark: 'bg-[var(--color-navy-900)] text-white hover:bg-[var(--color-navy-800)] shadow-sm',
  danger: 'bg-[var(--color-danger)] text-white hover:bg-[#b91c1c] shadow-sm',
  success: 'bg-[var(--color-success)] text-white hover:bg-[#166534] shadow-sm',
  ghost: 'bg-white text-[var(--color-text)] hover:bg-[var(--color-neutral-bg)] border border-[var(--color-border)]',
  subtle: 'bg-[var(--color-neutral-bg)] text-[var(--color-text)] hover:bg-[#e2e8f0]',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = '',
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}
