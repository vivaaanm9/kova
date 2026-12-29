/**
 * Pattern Breaker original puzzle builder.
 */
import { PATTERN_PUZZLES } from '../../data/patterns';

export const PATTERN_CONFIG = {
  Easy: { count: 4, mult: 1.0 },
  Medium: { count: 5, mult: 1.35 },
  Hard: { count: 6, mult: 1.75 },
  Expert: { count: 7, mult: 2.25 },
};

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export function buildPatternSession(difficulty) {
  const cfg = PATTERN_CONFIG[difficulty] || PATTERN_CONFIG.Easy;
  const exact = shuffle(PATTERN_PUZZLES.filter((p) => p.difficulty === difficulty));
  const others = shuffle(PATTERN_PUZZLES.filter((p) => p.difficulty !== difficulty));
  return [...exact, ...others].slice(0, cfg.count);
}
