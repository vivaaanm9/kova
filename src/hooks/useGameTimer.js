import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Pause-aware game timer hook.
 * Guarantees elapsed seconds freeze cleanly whenever `paused` is true.
 */
export function useGameTimer({ running = false, paused = false, countdownFrom = null, onExpire = null } = {}) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const expireCalledRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    if (!running || paused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 0.1;
        if (countdownFrom !== null && next >= countdownFrom && !expireCalledRef.current) {
          expireCalledRef.current = true;
          window.setTimeout(() => onExpireRef.current?.(), 0);
          return countdownFrom;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [running, paused, countdownFrom]);

  const reset = useCallback(() => {
    expireCalledRef.current = false;
    setElapsedSec(0);
  }, []);

  const remainingSec = countdownFrom !== null ? Math.max(0, countdownFrom - elapsedSec) : null;

  return {
    elapsedSec,
    displayElapsed: Math.floor(elapsedSec),
    remainingSec,
    displayRemaining: remainingSec !== null ? Math.ceil(remainingSec) : null,
    reset,
  };
}
