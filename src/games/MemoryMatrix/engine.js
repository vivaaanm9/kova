/**
 * Memory Matrix pure game engine.
 * Generates unique cell patterns scaled by difficulty & round.
 */
export const MEMORY_CONFIG = {
  Easy: { grid: 3, startLen: 3, totalRounds: 5, showMs: 1150, lives: 3, timeLimitSec: 90, mult: 1.0 },
  Medium: { grid: 4, startLen: 4, totalRounds: 6, showMs: 1000, lives: 3, timeLimitSec: 110, mult: 1.35 },
  Hard: { grid: 4, startLen: 5, totalRounds: 7, showMs: 850, lives: 2, timeLimitSec: 120, mult: 1.75 },
  Expert: { grid: 5, startLen: 6, totalRounds: 8, showMs: 750, lives: 2, timeLimitSec: 135, mult: 2.25 },
};

export function generatePattern(gridSize, count) {
  const total = gridSize * gridSize;
  const maxCount = Math.min(count, total - 1);
  const chosen = new Set();
  while (chosen.size < maxCount) {
    chosen.add(Math.floor(Math.random() * total));
  }
  return Array.from(chosen).sort((a, b) => a - b);
}

export function calculateRoundScore({ patternLen, streak, difficulty, speedBonus = 0 }) {
  const cfg = MEMORY_CONFIG[difficulty] || MEMORY_CONFIG.Easy;
  return Math.round((patternLen * 25 + streak * 20 + speedBonus) * cfg.mult);
}
