// src/components/businesses/BusinessRow.jsx
//
// Branch-level model: the business status is the WORST status across its branches (the backend also
// returns that branch's accessExpiresAt), so the chip here answers "how long left / how long expired"
// for the branch that needs attention most. The row is a Link; the delete button stops propagation.

import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ChevronRight } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import ExpiryChip from '../ui/ExpiryChip';
import { formatDate } from '../../utils/countdown';

export const BUSINESS_GRID = 'grid-cols-[1.7fr_0.9fr_1.2fr_0.7fr_0.8fr_auto]';

export default function BusinessRow({ business, onDeleteClick }) {
  const handleDeleteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onDeleteClick?.(business);
  };

  const initial = (business.businessName || '?')[0].toUpperCase();

  return (
    <Link
      to={`/businesses/${business.businessId}?ownerId=${business.ownerId}`}
      className={`grid ${BUSINESS_GRID} items-center gap-3 px-5 py-3.5 hover:bg-[var(--color-bg)] transition-colors border-b border-[var(--color-border)] last:border-b-0`}
    >
      <div className="min-w-0 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[var(--color-brand-50)] text-[var(--color-brand-700)] flex items-center justify-center text-sm font-semibold shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--color-text)] truncate">{business.businessName}</p>
          <p className="text-xs text-[var(--color-text-muted)] truncate">{business.ownerEmail}</p>
        </div>
      </div>

      <div>
        <StatusBadge status={business.subscriptionStatus} size="sm" />
        {business.businessStatus === 'suspended' && (
          <p className="text-[10px] text-[var(--color-danger)] mt-1">Account suspended</p>
        )}
      </div>

      <div className="min-w-0">
        <ExpiryChip branch={business} />
        {business.mostUrgentBranchName && business.branchCount > 1 && (
          <p className="text-[10px] text-[var(--color-text-muted)] mt-1 truncate">{business.mostUrgentBranchName}</p>
        )}
      </div>

      <div className="text-xs text-[var(--color-text-muted)]">
        {business.branchCount} branch{business.branchCount === 1 ? '' : 'es'}
      </div>

      <div className="text-xs text-[var(--color-text-muted)]">{formatDate(business.createdAt)}</div>

      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={handleDeleteClick}
          title="Permanently delete this business"
          aria-label="Delete business"
          className="p-2 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)] transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <ChevronRight className="w-4 h-4 text-slate-300" />
      </div>
    </Link>
  );
}
