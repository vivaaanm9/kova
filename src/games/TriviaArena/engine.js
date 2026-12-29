/**
 * Trivia Arena question builder engine.
 * Randomizes questions respecting category and difficulty filters.
 */
import { TRIVIA_QUESTIONS } from '../../data/trivia';

export const TRIVIA_CONFIG = {
  Easy: { count: 6, secPerQ: 22, mult: 1.0 },
  Medium: { count: 8, secPerQ: 18, mult: 1.35 },
  Hard: { count: 10, secPerQ: 15, mult: 1.75 },
  Expert: { count: 12, secPerQ: 12, mult: 2.25 },
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildTriviaRound({ category = 'Mixed Arena', difficulty = 'Easy' }) {
  const cfg = TRIVIA_CONFIG[difficulty] || TRIVIA_CONFIG.Easy;
  const catPool =
    category === 'Mixed Arena'
      ? TRIVIA_QUESTIONS
      : TRIVIA_QUESTIONS.filter((q) => q.category === category);

  const exactDiff = shuffle(catPool.filter((q) => q.difficulty === difficulty));
  const restCat = shuffle(catPool.filter((q) => q.difficulty !== difficulty));
  let pool = [...exactDiff, ...restCat];

  if (pool.length < cfg.count) {
    const extras = shuffle(TRIVIA_QUESTIONS.filter((q) => !pool.some((p) => p.id === q.id)));
    pool = [...pool, ...extras];
  }
  return pool.slice(0, Math.min(cfg.count, pool.length));
}
