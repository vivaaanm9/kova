/**
 * Unified XP, leveling, and coin economy constants.
 * No daily login bonuses or streak-based retention dark patterns.
 */
export const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard', 'Expert'];

export const DIFFICULTY_MULTIPLIERS = {
  Easy: 1.0,
  Medium: 1.35,
  Hard: 1.75,
  Expert: 2.25,
};

export const POWERUP_SCORE_PENALTY_RATE = 0.08; // 8% transparent adjustment per power-up used (capped at 40%)
export const MAX_POWERUP_PENALTY = 0.4;

export const LEVEL_TITLES = [
  { minLevel: 1, title: 'Newcomer' },
  { minLevel: 3, title: 'Explorer' },
  { minLevel: 6, title: 'Tactician' },
  { minLevel: 10, title: 'Strategist' },
  { minLevel: 15, title: 'Virtuoso' },
  { minLevel: 22, title: 'Grandmaster' },
  { minLevel: 30, title: 'Luminary' },
];

export function xpRequiredForLevel(level) {
  if (level <= 1) return 0;
  // Smooth quadratic progression: L2=150, L3=370, L4=660, L5=1020...
  return Math.round(120 * (level - 1) + 30 * (level - 1) * (level - 1));
}

export function getLevelFromXp(totalXp = 0) {
  let level = 1;
  while (xpRequiredForLevel(level + 1) <= totalXp) {
    level += 1;
  }
  const currentLevelFloor = xpRequiredForLevel(level);
  const nextLevelXp = xpRequiredForLevel(level + 1);
  const xpIntoLevel = totalXp - currentLevelFloor;
  const xpNeeded = nextLevelXp - currentLevelFloor;
  const progress = xpNeeded > 0 ? Math.min(100, Math.round((xpIntoLevel / xpNeeded) * 100)) : 100;

  let title = LEVEL_TITLES[0].title;
  for (const tier of LEVEL_TITLES) {
    if (level >= tier.minLevel) title = tier.title;
  }

  return {
    level,
    title,
    totalXp,
    xpIntoLevel,
    xpNeeded,
    nextLevelXp,
    progress,
  };
}
