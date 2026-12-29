/**
 * Reward calculation service.
 * Enforces rule: XP and completion rewards are ONLY granted when a game is completed.
 * Abandoned or incomplete attempts yield 0 XP and 0 coins.
 */
import { GAMES_BY_ID } from '../../constants/games';
import { DIFFICULTY_MULTIPLIERS, getLevelFromXp } from '../../constants/progression';

export function calculateGameRewards({
  gameId,
  difficulty = 'Easy',
  completed = false,
  won = false,
  adjustedScore = 0,
  accuracy = null,
  isPersonalBest = false,
  isDailyChallenge = false,
}) {
  if (!completed) {
    return {
      xpEarned: 0,
      coinsEarned: 0,
      breakdown: [{ label: 'Incomplete Attempt', xp: 0, coins: 0 }],
      eligible: false,
    };
  }

  const game = GAMES_BY_ID[gameId];
  const baseXp = game?.baseXp ?? 45;
  const baseCoins = game?.baseCoins ?? 22;
  const diffMult = DIFFICULTY_MULTIPLIERS[difficulty] ?? 1.0;

  const completionXp = Math.round(baseXp * (won ? 1.0 : 0.55) * diffMult);
  const completionCoins = Math.round(baseCoins * (won ? 1.0 : 0.5) * diffMult);

  const scoreBonusXp = Math.min(80, Math.round(adjustedScore / 40));
  const scoreBonusCoins = Math.min(40, Math.round(adjustedScore / 85));

  const accuracyBonusXp = accuracy != null && accuracy >= 90 ? 25 : accuracy != null && accuracy >= 75 ? 12 : 0;
  const accuracyBonusCoins = accuracy != null && accuracy >= 90 ? 15 : accuracy != null && accuracy >= 75 ? 6 : 0;

  const pbBonusXp = isPersonalBest ? 20 : 0;
  const pbBonusCoins = isPersonalBest ? 12 : 0;

  const dailyBonusXp = isDailyChallenge ? 35 : 0;
  const dailyBonusCoins = isDailyChallenge ? 25 : 0;

  const breakdown = [
    { label: `${won ? 'Victory' : 'Completion'} (${difficulty})`, xp: completionXp, coins: completionCoins },
  ];
  if (scoreBonusXp > 0 || scoreBonusCoins > 0) {
    breakdown.push({ label: 'Score Performance', xp: scoreBonusXp, coins: scoreBonusCoins });
  }
  if (accuracyBonusXp > 0) {
    breakdown.push({ label: `Accuracy Bonus (${Math.round(accuracy)}%)`, xp: accuracyBonusXp, coins: accuracyBonusCoins });
  }
  if (pbBonusXp > 0) {
    breakdown.push({ label: 'New Personal Best', xp: pbBonusXp, coins: pbBonusCoins });
  }
  if (dailyBonusXp > 0) {
    breakdown.push({ label: 'Daily Challenge Bonus', xp: dailyBonusXp, coins: dailyBonusCoins });
  }

  const xpEarned = completionXp + scoreBonusXp + accuracyBonusXp + pbBonusXp + dailyBonusXp;
  const coinsEarned = completionCoins + scoreBonusCoins + accuracyBonusCoins + pbBonusCoins + dailyBonusCoins;

  return {
    xpEarned,
    coinsEarned,
    breakdown,
    eligible: true,
  };
}

export function checkLevelUp(previousTotalXp, newTotalXp) {
  const before = getLevelFromXp(previousTotalXp);
  const after = getLevelFromXp(newTotalXp);
  return {
    leveledUp: after.level > before.level,
    previousLevel: before.level,
    newLevel: after.level,
    newTitle: after.title,
  };
}
