// src/components/subscriptions/SubscriptionBranchRow.jsx
//
// One row per BRANCH (the billable unit). The "Access" column is the smart one: live branches show
// time left, lapsed branches show how long ago access ended ("Expired 3d 4h ago").
// Clicking through lands on the business detail page, where activate/suspend/resume live.

import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../ui/StatusBadge';
import ExpiryChip from '../ui/ExpiryChip';
import { isLapsed } from '../../utils/expiry';

const PLAN_LABELS = {
  monthly: '1 Month',
  biannual: '6 Months',
  annual: '12 Months',
  custom: 'Custom',
};

export const SUB_GRID = 'grid-cols-[1.4fr_1.2fr_0.8fr_0.8fr_1.2fr_0.7fr]';

export default function SubscriptionBranchRow({ branch }) {
  // Show "Expired" as the badge when the clock has run out, even if the status sweep hasn't flipped it yet
  const badgeStatus = isLapsed(branch) ? 'expired' : branch.subscriptionStatus;

  return (
    <Link
      to={`/businesses/${branch.businessId}?ownerId=${branch.ownerId}`}
      className={`grid ${SUB_GRID} items-center gap-3 px-5 py-3.5 hover:bg-[var(--color-bg)] transition-colors border-b border-[var(--color-border)] last:border-b-0`}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--color-text)] truncate">
          {branch.branchName}
          {branch.isMain && (
            <span className="ml-1.5 align-middle text-[9px] font-semibold tracking-wider px-1.5 py-0.5 rounded bg-[var(--color-neutral-bg)] text-[var(--color-text-muted)]">MAIN</span>
          )}
        </p>
        <p className="text-xs text-[var(--color-text-muted)] truncate">{branch.businessName}</p>
      </div>

      <div className="text-xs text-[var(--color-text-muted)] truncate">{branch.ownerEmail}</div>

      <div><StatusBadge status={badgeStatus} size="sm" /></div>

      <div className="text-xs text-[var(--color-text-muted)]">
        {branch.subscriptionPlan ? (PLAN_LABELS[branch.subscriptionPlan] || branch.subscriptionPlan) : '—'}
      </div>

      <div><ExpiryChip branch={branch} /></div>

      <div className="text-xs font-medium text-[var(--color-text)] tabular">
        {branch.lastPaymentAmount ? `$${branch.lastPaymentAmount}` : '—'}
      </div>
    </Link>
  );
}
