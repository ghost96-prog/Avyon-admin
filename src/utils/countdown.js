// src/utils/countdown.js
//
// Same format as the POS app's PinModal countdown ("1d:2h:30m:2s") so the
// admin sees the identical representation their customer sees — useful
// when troubleshooting "the customer says it shows X" support calls.

export function formatCountdown(msRemaining) {
  if (msRemaining === null || msRemaining === undefined || msRemaining <= 0) return null;

  const totalSeconds = Math.floor(msRemaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${days}d:${hours}h:${minutes}m:${seconds}s`;
}

/**
 * Compact human duration for "how long ago" / "how long left" labels.
 *   45s -> "<1m"   · 5m -> "5m"   · 3h 20m -> "3h 20m"   · 2d 4h -> "2d 4h"
 *   45d -> "1mo 15d"   · 400d -> "1y 1mo"
 * Shows at most two units so it stays scannable in a table cell.
 */
export function formatDurationShort(ms) {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return '—';
  const abs = Math.max(0, ms);
  const mins = Math.floor(abs / 60000);
  if (mins < 1) return '<1m';
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (days >= 365) {
    const y = Math.floor(days / 365);
    const mo = Math.floor((days % 365) / 30);
    return mo ? `${y}y ${mo}mo` : `${y}y`;
  }
  if (days >= 30) {
    const mo = Math.floor(days / 30);
    const d = days % 30;
    return d ? `${mo}mo ${d}d` : `${mo}mo`;
  }
  if (days >= 1) {
    const h = hours % 24;
    return h ? `${days}d ${h}h` : `${days}d`;
  }
  if (hours >= 1) {
    const m = mins % 60;
    return m ? `${hours}h ${m}m` : `${hours}h`;
  }
  return `${mins}m`;
}

/** Wordy version for detail pages: "3 days, 4 hours". */
export function formatDurationLong(ms) {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return '—';
  const abs = Math.max(0, ms);
  const mins = Math.floor(abs / 60000);
  if (mins < 1) return 'less than a minute';
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  if (days >= 365) {
    const y = Math.floor(days / 365);
    const mo = Math.floor((days % 365) / 30);
    return mo ? `${plural(y, 'year')}, ${plural(mo, 'month')}` : plural(y, 'year');
  }
  if (days >= 30) {
    const mo = Math.floor(days / 30);
    const d = days % 30;
    return d ? `${plural(mo, 'month')}, ${plural(d, 'day')}` : plural(mo, 'month');
  }
  if (days >= 1) {
    const h = hours % 24;
    return h ? `${plural(days, 'day')}, ${plural(h, 'hour')}` : plural(days, 'day');
  }
  if (hours >= 1) {
    const m = mins % 60;
    return m ? `${plural(hours, 'hour')}, ${plural(m, 'minute')}` : plural(hours, 'hour');
  }
  return plural(mins, 'minute');
}

export function formatDate(timestamp) {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(timestamp) {
  if (!timestamp) return '—';
  return new Date(timestamp).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
