// src/utils/dateRange.js
//
// All date-range logic for the admin panel lives here so every screen agrees on what
// "today", "this month" etc. mean.
//
// THE BUG THIS FIXES: the old code built a range from `new Date()` and then turned it into a
// "YYYY-MM-DD" string with `date.toISOString().split('T')[0]`. toISOString() converts to UTC, so
// for anyone EAST of UTC (e.g. Zimbabwe, UTC+2) local midnight on 1 Dec became "2026-11-30".
// "This month" therefore started a day early (and ended a day early), which is why payments from
// 30 November showed up on 1 December. Dates are now always read from the LOCAL calendar
// (getFullYear / getMonth / getDate), and the browser's IANA timezone is sent to the backend so it
// cuts the day boundaries in the same timezone instead of in UTC.

const pad = (n) => String(n).padStart(2, '0');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Local calendar date -> "YYYY-MM-DD" (NOT via toISOString, which is UTC). */
export function toLocalDateString(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "YYYY-MM-DD" -> Date at LOCAL midnight (new Date("YYYY-MM-DD") would be UTC midnight). */
export function parseLocalDate(str) {
  const [y, m, d] = String(str).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** The browser's IANA timezone, e.g. "Africa/Harare". Sent to the API with every ranged request. */
export function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

/** Query-string fragment for a range: startDate, endDate (local calendar days) and tz. */
export function rangeQuery(start, end) {
  const params = new URLSearchParams({
    startDate: toLocalDateString(start),
    endDate: toLocalDateString(end),
    tz: getBrowserTimeZone(),
  });
  return params.toString();
}

export function startOfToday() {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}

export function addDays(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function isSameDay(a, b) {
  return toLocalDateString(a) === toLocalDateString(b);
}

export function formatDateDisplay(d) {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatRangeLabel(start, end) {
  if (isSameDay(start, end)) return formatDateDisplay(start);
  if (start.getFullYear() === end.getFullYear()) {
    if (start.getMonth() === end.getMonth()) {
      return `${start.getDate()} – ${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
    }
    return `${start.getDate()} ${MONTHS[start.getMonth()]} – ${end.getDate()} ${MONTHS[end.getMonth()]} ${end.getFullYear()}`;
  }
  return `${formatDateDisplay(start)} – ${formatDateDisplay(end)}`;
}

export const DATE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last_7', label: 'Last 7 days' },
  { id: 'last_30', label: 'Last 30 days' },
  { id: 'this_week', label: 'This week' },
  { id: 'last_week', label: 'Last week' },
  { id: 'this_month', label: 'This month' },
  { id: 'last_month', label: 'Last month' },
  { id: 'this_year', label: 'This year' },
];

/**
 * Start/end (local midnight Dates, both inclusive) for a preset, anchored to the real current day.
 * `type` drives what the previous / next arrows do.
 */
export function computePresetRange(presetId) {
  const today = startOfToday();
  const y = today.getFullYear();
  const m = today.getMonth();
  const dow = today.getDay(); // 0 = Sunday

  switch (presetId) {
    case 'today':
      return { start: today, end: today, type: 'day' };
    case 'yesterday': {
      const d = addDays(today, -1);
      return { start: d, end: d, type: 'day' };
    }
    case 'last_7':
      return { start: addDays(today, -6), end: today, type: 'custom' };
    case 'last_30':
      return { start: addDays(today, -29), end: today, type: 'custom' };
    case 'this_week':
      return { start: addDays(today, -dow), end: addDays(today, 6 - dow), type: 'week' };
    case 'last_week':
      return { start: addDays(today, -dow - 7), end: addDays(today, -dow - 1), type: 'week' };
    case 'this_month':
      return { start: new Date(y, m, 1), end: new Date(y, m + 1, 0), type: 'month' };
    case 'last_month':
      return { start: new Date(y, m - 1, 1), end: new Date(y, m, 0), type: 'month' };
    case 'this_year':
      return { start: new Date(y, 0, 1), end: new Date(y, 11, 31), type: 'year' };
    default:
      return { start: new Date(y, m, 1), end: new Date(y, m + 1, 0), type: 'month' };
  }
}

/** Move a range one period back (-1) or forward (+1) according to its type. */
export function shiftRange({ start, end, type }, dir) {
  if (type === 'day') {
    return { start: addDays(start, dir), end: addDays(end, dir), type };
  }
  if (type === 'week') {
    return { start: addDays(start, 7 * dir), end: addDays(end, 7 * dir), type };
  }
  if (type === 'month') {
    // Re-anchor to whole-month boundaries so a 31st never overflows into the wrong month.
    const s = new Date(start.getFullYear(), start.getMonth() + dir, 1);
    return { start: s, end: new Date(s.getFullYear(), s.getMonth() + 1, 0), type };
  }
  if (type === 'year') {
    const yr = start.getFullYear() + dir;
    return { start: new Date(yr, 0, 1), end: new Date(yr, 11, 31), type };
  }
  // custom: slide by the length of the range
  const spanDays = Math.round((end - start) / 86400000) + 1;
  return { start: addDays(start, spanDays * dir), end: addDays(end, spanDays * dir), type: 'custom' };
}
