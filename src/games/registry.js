import { lazy } from 'react';

/**
 * Lazy-loaded game registry for optimal bundle splitting.
 */
export const GAME_COMPONENTS = {
  'memory-matrix': lazy(() => import('./MemoryMatrix/MemoryMatrix')),
  'fusion-2048': lazy(() => import('./Fusion2048/Fusion2048')),
  'reflex-rush': lazy(() => import('./ReflexRush/ReflexRush')),
  'word-detective': lazy(() => import('./WordDetective/WordDetective')),
  'precision-strike': lazy(() => import('./PrecisionStrike/PrecisionStrike')),
  'trivia-arena': lazy(() => import('./TriviaArena/TriviaArena')),
  'micro-racer': lazy(() => import('./MicroRacer/MicroRacer')),
  'tic-tac-toe-pro': lazy(() => import('./TicTacToePro/TicTacToePro')),
  'pattern-breaker': lazy(() => import('./PatternBreaker/PatternBreaker')),
  'orbit-escape': lazy(() => import('./OrbitEscape/OrbitEscape')),
  'sudoku-mini': lazy(() => import('./SudokuMini/SudokuMini')),
};
