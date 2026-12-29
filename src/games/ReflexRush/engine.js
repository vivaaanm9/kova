/**
 * Reflex Rush original reaction-speed engine.
 * Includes unpredictable delays and deceptive decoy signals.
 */
export const REFLEX_CONFIG = {
  Easy: { rounds: 6, decoyChance: 0.15, minDelay: 1200, maxDelay: 2700, mult: 1.0 },
  Medium: { rounds: 8, decoyChance: 0.28, minDelay: 1000, maxDelay: 2600, mult: 1.35 },
  Hard: { rounds: 10, decoyChance: 0.38, minDelay: 850, maxDelay: 2500, mult: 1.75 },
  Expert: { rounds: 12, decoyChance: 0.45, minDelay: 700, maxDelay: 2400, mult: 2.25 },
};

export function randomDelay(cfg) {
  return Math.round(cfg.minDelay + Math.random() * (cfg.maxDelay - cfg.minDelay));
}

export function scoreReactionMs(ms, difficulty) {
  const cfg = REFLEX_CONFIG[difficulty] || REFLEX_CONFIG.Easy;
  // Smooth curve: 160ms => ~190 base, 300ms => ~120 base, 600ms => ~40 base
  const base = Math.max(20, Math.round(250 - ms * 0.42));
  return Math.round(base * cfg.mult);
}
