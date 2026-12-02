// src/components/ui/Card.jsx
import React from 'react';

export default function Card({ children, className = '', padded = true, hover = false }) {
  return (
    <div
      className={`bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl shadow-[var(--shadow-card)] ${
        padded ? 'p-5' : ''
      } ${hover ? 'transition-shadow hover:shadow-[var(--shadow-pop)]' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
