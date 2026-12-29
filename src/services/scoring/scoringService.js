/**
 * Transparent scoring & power-up adjustment service.
 * Never silently alters scores — always exposes rawScore, powerUpsUsed,
 * adjustmentPct, and final adjustedScore.
 */
import {
  DIFFICULTY_MULTIPLIERS,
  MAX_POWERUP_PENALTY,
  POWERUP_SCORE_PENALTY_RATE,
} from '../../constants/progression';

export function computeAdjustedScore({ rawScore = 0, powerUpsUsed = [] }) {
  const safeRaw = Math.max(0, Math.round(rawScore));
  const usedCount = Array.isArray(powerUpsUsed) ? powerUpsUsed.length : 0;
  const penaltyFraction = Math.min(MAX_POWERUP_PENALTY, usedCount * POWERUP_SCORE_PENALTY_RATE);
  const adjustmentPct = Math.round(penaltyFraction * 100);
  const penaltyPoints = Math.round(safeRaw * penaltyFraction);
  const adjustedScore = Math.max(0, safeRaw - penaltyPoints);

  return {
    rawScore: safeRaw,
    powerUpsUsed: Array.isArray(powerUpsUsed) ? [...powerUpsUsed] : [],
    penaltyFraction,
    adjustmentPct,
    penaltyPoints,
    adjustedScore,
  };
}

export function getPerformanceRating({ won = false, completed = false, accuracy = null, adjustedScore = 0, difficulty = 'Easy' }) {
  if (!completed) return { label: 'Incomplete', grade: '—', tone: 'neutral' };
  const mult = DIFFICULTY_MULTIPLIERS[difficulty] || 1;
  const weighted = adjustedScore * (won ? 1.15 : 0.75) * (accuracy != null ? 0.65 + (accuracy / 100) * 0.35 : 1);

  if (won && ((accuracy != null && accuracy >= 95) || weighted >= 900 * mult)) {
    return { label: 'Masterful', grade: 'S', tone: 'accent' };
  }
  if (won && ((accuracy != null && accuracy >= 80) || weighted >= 450 * mult)) {
    return { label: 'Strong', grade: 'A', tone: 'success' };
  }
  if (won || adjustedScore >= 250 * mult) {
    return { label: 'Solid', grade: 'B', tone: 'info' };
  }
  return { label: 'Keep Climbing', grade: 'C', tone: 'warning' };
}
