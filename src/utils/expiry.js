// src/utils/expiry.js
//
// One place that answers "what is the access situation of this branch right now?" so the
// dashboard, lists and detail cards all say the same thing.
//
//   live      trial / active and the expiry is still in the future   -> ms = time LEFT
//   expired   status is expired, or trial/active whose expiry has passed -> ms = time SINCE expiry
//   suspended suspended by the admin (billing/abuse)                  -> no clock
//   none      no expiry date recorded
//
// "Expired for" is measured from accessExpiresAt (the moment access actually ended), not from
// when the status field was last rewritten, so it is right even if the nightly status sweep
// hasn't flipped the branch to "expired" yet.

export const HOUR = 60 * 60 * 1000;
export const DAY = 24 * HOUR;

export function getExpiryInfo(branch, now = Date.now()) {
  const status = branch?.subscriptionStatus;
  const expiresAt = branch?.accessExpiresAt;

  if (status === 'suspended') return { kind: 'suspended', ms: null };
  if (status === 'cancelled') return { kind: 'cancelled', ms: null };
  if (!expiresAt) return { kind: 'none', ms: null };

  const diff = expiresAt - now;
  if (diff > 0 && ['trial', 'active'].includes(status)) {
    return {
      kind: 'live',
      ms: diff,
      urgency: diff < DAY ? 'critical' : diff < 3 * DAY ? 'soon' : 'ok',
    };
  }
  // Past expiry (status may still say trial/active until the sweep runs)
  return { kind: 'expired', ms: Math.max(0, now - expiresAt) };
}

/** True when access has ended (status expired, or expiry passed). */
export function isLapsed(branch, now = Date.now()) {
  return getExpiryInfo(branch, now).kind === 'expired';
}
