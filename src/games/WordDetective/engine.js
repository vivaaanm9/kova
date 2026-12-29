/**
 * Word Detective pure logic engine.
 * Handles exact Wordle-style positional feedback with proper duplicate-letter accounting.
 */
import { WORD_DATASET } from '../../data/words';

export const WORD_CONFIG = {
  Easy: { maxAttempts: 6, mult: 1.0 },
  Medium: { maxAttempts: 6, mult: 1.35 },
  Hard: { maxAttempts: 6, mult: 1.75 },
  Expert: { maxAttempts: 6, mult: 2.25 },
};

export function pickWord(difficulty, excludeWord = null) {
  const pool = WORD_DATASET[difficulty] || WORD_DATASET.Easy;
  const filtered = excludeWord ? pool.filter((w) => w.word !== excludeWord) : pool;
  const chosen = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
  return chosen;
}

export function evaluateGuess(guess, target) {
  const g = guess.toUpperCase();
  const t = target.toUpperCase();
  const result = Array(t.length).fill('absent');
  const remaining = {};

  for (let i = 0; i < t.length; i++) {
    if (g[i] === t[i]) {
      result[i] = 'correct';
    } else {
      remaining[t[i]] = (remaining[t[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < t.length; i++) {
    if (result[i] === 'correct') continue;
    if (remaining[g[i]] > 0) {
      result[i] = 'present';
      remaining[g[i]] -= 1;
    }
  }
  return result;
}
