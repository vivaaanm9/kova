/**
 * Achievement evaluation engine.
 * Computes live progress for every achievement and prevents duplicate unlocks.
 */
import { ACHIEVEMENTS } from '../../constants/achievements';
import { getLevelFromXp } from '../../constants/progression';

export function computeAchievementMetrics(state) {
  const history = state.gameHistory || [];
  const completedRuns = history.filter((r) => r.completed);
  const uniqueGamesCompleted = new Set(completedRuns.map((r) => r.gameId)).size;
  const bestSingleScore = completedRuns.reduce((max, r) => Math.max(max, r.adjustedScore || 0), 0);
  const perfectAccuracyCount = completedRuns.filter((r) => r.accuracy === 100).length;
  const expertWins = completedRuns.filter((r) => r.difficulty === 'Expert' && r.won).length;
  const quickWin = completedRuns.some((r) => r.won && r.durationSec > 0 && r.durationSec <= 45) ? 1 : 0;
  const sudokuWins = completedRuns.filter((r) => r.gameId === 'sudoku-mini' && r.won).length;
  const patternWins = completedRuns.filter((r) => r.gameId === 'pattern-breaker' && r.won).length;
  const fastReflex = completedRuns.some(
    (r) => r.gameId === 'reflex-rush' && r.meta?.avgReactionMs > 0 && r.meta.avgReactionMs <= 320
  ) ? 1 : 0;
  const expertTttHeld = completedRuns.some(
    (r) => r.gameId === 'tic-tac-toe-pro' && r.difficulty === 'Expert' && r.meta?.seriesLost !== true
  ) ? 1 : 0;
  const playerLevel = getLevelFromXp(state.playerProgress?.totalXp || 0).level;
  const purchasedCount = (state.purchaseHistory || []).length;
  const hasNickname = (state.playerProfile?.nickname || '').trim().length > 0 ? 1 : 0;

  return {
    completedGames: state.playerProgress?.completedGames || 0,
    hasNickname,
    uniqueGamesCompleted,
    bestSingleScore,
    fastReflex,
    quickWin,
    sudokuWins,
    patternWins,
    perfectAccuracyCount,
    expertWins,
    expertTttHeld,
    playerLevel,
    purchasedCount,
  };
}

export function evaluateAchievements(state) {
  const metrics = computeAchievementMetrics(state);
  const unlockedMap = state.achievements?.unlocked || {};
  const newlyUnlocked = [];

  for (const ach of ACHIEVEMENTS) {
    if (unlockedMap[ach.id]) continue;
    const currentValue = metrics[ach.metric] ?? 0;
    if (currentValue >= ach.target) {
      newlyUnlocked.push(ach);
    }
  }

  return { newlyUnlocked, metrics };
}

export function getAchievementStatuses(state) {
  const metrics = computeAchievementMetrics(state);
  const unlockedMap = state.achievements?.unlocked || {};

  return ACHIEVEMENTS.map((ach) => {
    const currentValue = Math.min(ach.target, metrics[ach.metric] ?? 0);
    const unlockedRecord = unlockedMap[ach.id];
    const progressPct = Math.min(100, Math.round((currentValue / ach.target) * 100));
    return {
      ...ach,
      unlocked: Boolean(unlockedRecord),
      unlockedAt: unlockedRecord?.unlockedAt || null,
      currentValue,
      progressPct,
    };
  });
}
