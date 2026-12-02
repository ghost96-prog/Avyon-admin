// src/hooks/useLiveCountdown.js
//
// Ticks a countdown string every second from a fixed accessExpiresAt
// timestamp, purely client-side — same approach as the POS app's
// useAccessCountdown, just without the AccessStatusManager networking
// layer (the admin panel always has a fresh accessExpiresAt from the
// list/detail API response; it doesn't need its own offline cache).
//
// Also exposes `expiredForMs` — how long ago access ended (0 while still live) — so lists can say
// "Expired 3d 4h ago". Once expired the clock only needs minute precision, so it ticks every 30s
// instead of every second (a table of 200 expired rows shouldn't re-render 200×/second).

import { useState, useEffect } from 'react';
import { formatCountdown } from '../utils/countdown';

export function useLiveCountdown(accessExpiresAt) {
  const [now, setNow] = useState(Date.now());
  const expired = !!accessExpiresAt && accessExpiresAt - now <= 0;

  useEffect(() => {
    if (!accessExpiresAt) return undefined;
    const interval = setInterval(() => setNow(Date.now()), expired ? 30000 : 1000);
    return () => clearInterval(interval);
  }, [accessExpiresAt, expired]);

  if (!accessExpiresAt) return { countdownText: null, msRemaining: null, expiredForMs: null };

  const msRemaining = accessExpiresAt - now;
  return {
    countdownText: formatCountdown(msRemaining),
    msRemaining: Math.max(0, msRemaining),
    expiredForMs: msRemaining <= 0 ? -msRemaining : 0,
  };
}

export default useLiveCountdown;
