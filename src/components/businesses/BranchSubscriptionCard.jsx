// src/components/businesses/BranchSubscriptionCard.jsx
//
// One card per branch inside BranchesSection. Besides the live countdown it says how long an
// expired branch has been expired ("Expired for 3 days, 4 hours") and since when, measured from
// accessExpiresAt, so it is correct even if the status sweep hasn't flipped the branch yet.

import React from 'react';
import StatusBadge from '../ui/StatusBadge';
import Button from '../ui/Button';
import { useLiveCountdown } from '../../hooks/useLiveCountdown';
import { formatDateTime, formatDurationLong } from '../../utils/countdown';
import { isLapsed, DAY } from '../../utils/expiry';

const PLAN_LABELS = {
  monthly: '1 Month Plan',
  biannual: '6 Month Plan',
  annual: '12 Month Plan',
  custom: 'Custom Plan',
};

export default function BranchSubscriptionCard({ branch, onActivate, onSuspend, onResume }) {
  const { countdownText, msRemaining, expiredForMs } = useLiveCountdown(branch.accessExpiresAt);
  const isSuspended = branch.subscriptionStatus === 'suspended';
  const lapsed = !isSuspended && isLapsed(branch);
  const isLowTime = !lapsed && msRemaining !== null && msRemaining < DAY;
  const badgeStatus = lapsed ? 'expired' : branch.subscriptionStatus;

  let label = branch.subscriptionStatus === 'trial' ? 'Trial ends in' : 'Subscription ends in';
  if (isSuspended) label = 'Suspended reason';
  if (lapsed) label = 'Expired for';

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[var(--color-navy-950)] to-[var(--color-navy-900)] rounded-2xl p-5 text-white">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-1">
            <h4 className="text-sm font-semibold truncate">
              {branch.name}
              {branch.isMain && <span className="text-[10px] text-white/40 ml-1.5 font-normal">MAIN</span>}
            </h4>
            <StatusBadge status={badgeStatus} size="sm" />
          </div>
          <p className="text-xs text-white/45">
            {branch.subscriptionPlan && <>{PLAN_LABELS[branch.subscriptionPlan] || branch.subscriptionPlan} · </>}
            Last payment: {branch.lastPaymentAmount ? `$${branch.lastPaymentAmount} via ${branch.lastPaymentMethod || '—'}` : 'none recorded'}
          </p>
        </div>

        <div className="flex gap-2 shrink-0">
          {isSuspended ? (
            <Button variant="success" size="sm" onClick={onResume}>Resume</Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="!bg-transparent !border-white/20 !text-white hover:!bg-white/10" onClick={onSuspend}>
                Suspend
              </Button>
              <Button variant="primary" size="sm" onClick={onActivate}>
                {lapsed ? 'Reactivate' : 'Activate / Extend'}
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <p className="text-[10px] text-white/45 uppercase tracking-wider mb-1">{label}</p>
          {isSuspended ? (
            <p className="text-xs text-white/90">{branch.suspendedReason || 'No reason given'}</p>
          ) : lapsed ? (
            <>
              <p className="text-base font-semibold text-[#fca5a5]">
                {expiredForMs > 0 ? formatDurationLong(expiredForMs) : 'Expired'}
              </p>
              {expiredForMs > 0 && <p className="text-[11px] text-white/45 mt-0.5">ago</p>}
            </>
          ) : (
            <p className={`tabular text-base font-semibold ${isLowTime ? 'text-[#fcd34d]' : 'text-white'}`}>
              {countdownText || '—'}
            </p>
          )}
        </div>
        <div>
          <p className="text-[10px] text-white/45 uppercase tracking-wider mb-1">{lapsed ? 'Expired on' : 'Access expires'}</p>
          <p className="text-xs text-white/90">{formatDateTime(branch.accessExpiresAt)}</p>
        </div>
      </div>
    </div>
  );
}
