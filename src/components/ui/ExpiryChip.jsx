// src/components/ui/ExpiryChip.jsx
//
// The "smart" expiry indicator used everywhere a branch's access state is listed:
//   live      ->  "2d:4h:31m:9s"      (live countdown; green, amber under 3 days, orange under 24h)
//   expired   ->  "Expired 3d 4h ago"  (red)  — measured from accessExpiresAt, i.e. when access
//                                              really ended, even if the status sweep hasn't run
//   suspended ->  "Suspended"          (grey)
// `ticking` swaps the short label for the exact live clock ("2d:4h:31m:9s"), for detail cards.

import React from 'react';
import { Clock, TimerOff, PauseCircle } from 'lucide-react';
import { useLiveCountdown } from '../../hooks/useLiveCountdown';
import { formatDurationShort } from '../../utils/countdown';
import { DAY } from '../../utils/expiry';

const TONES = {
  ok: 'bg-[var(--color-success-bg)] text-[var(--color-success)]',
  soon: 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]',
  critical: 'bg-[#ffedd5] text-[#c2410c]',
  expired: 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]',
  muted: 'bg-[var(--color-neutral-bg)] text-[var(--color-neutral)]',
};

export default function ExpiryChip({ branch, ticking = true, className = '' }) {
  const { countdownText, msRemaining, expiredForMs } = useLiveCountdown(branch?.accessExpiresAt);
  const status = branch?.subscriptionStatus;

  let tone = 'muted';
  let Icon = Clock;
  let text = '—';

  if (status === 'suspended') {
    Icon = PauseCircle;
    text = 'Suspended';
  } else if (status === 'cancelled') {
    text = 'Cancelled';
  } else if (!branch?.accessExpiresAt) {
    text = status === 'expired' ? 'Expired' : '—';
    if (status === 'expired') { tone = 'expired'; Icon = TimerOff; }
  } else if (expiredForMs > 0 || status === 'expired') {
    tone = 'expired';
    Icon = TimerOff;
    text = expiredForMs > 0 ? `Expired ${formatDurationShort(expiredForMs)} ago` : 'Expired';
  } else {
    tone = msRemaining < DAY ? 'critical' : msRemaining < 3 * DAY ? 'soon' : 'ok';
    // Live clock with every unit, counting down each second: 2d:4h:31m:9s
    text = ticking ? countdownText : `${formatDurationShort(msRemaining)} left`;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap tabular ${TONES[tone]} ${className}`}>
      <Icon className="w-3 h-3 shrink-0" strokeWidth={2.2} />
      {text}
    </span>
  );
}