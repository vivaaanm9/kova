/**
 * Local analytics, trending calculation, recommendations, and deterministic Daily Challenge.
 * Uses ONLY actual locally stored player history — zero fabricated popularity or stats.
 */
import { GAMES, GAMES_BY_ID } from '../../constants/games';

export function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallenge(dailyChallengeState) {
  const dateKey = getTodayKey();
  // Deterministic hash from local date string
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const game = GAMES[hash % GAMES.length];
  const diffs = ['Easy', 'Medium', 'Hard'];
  const difficulty = diffs[(hash >> 4) % diffs.length];
  const targetScore = difficulty === 'Easy' ? 220 : difficulty === 'Medium' ? 350 : 480;
  const completedToday = dailyChallengeState?.lastCompletedDate === dateKey;

  return {
    dateKey,
    game,
    difficulty,
    targetScore,
    completedToday,
    bonusXp: 35,
    bonusCoins: 25,
  };
}

export function getRecentlyPlayedGames(state, limit = 6) {
  const history = state.gameHistory || [];
  const seen = new Set();
  const out = [];
  for (const rec of history) {
    if (seen.has(rec.gameId) || !GAMES_BY_ID[rec.gameId]) continue;
    seen.add(rec.gameId);
    out.push({
      game: GAMES_BY_ID[rec.gameId],
      lastRecord: rec,
    });
    if (out.length >= limit) break;
  }
  return out;
}

export function getTrendingGames(state, limit = 6) {
  const byGame = state.gameStatistics?.byGame || {};
  const hasAnyPlays = Object.values(byGame).some((s) => (s?.plays || 0) > 0);
  const ranked = [...GAMES].sort((a, b) => {
    const pa = byGame[a.id]?.plays || 0;
    const pb = byGame[b.id]?.plays || 0;
    if (hasAnyPlays && pb !== pa) return pb - pa;
    return (b.featuredWeight || 0) - (a.featuredWeight || 0);
  });
  return {
    isPersonalized: hasAnyPlays,
    items: ranked.slice(0, limit).map((game) => ({
      game,
      plays: byGame[game.id]?.plays || 0,
    })),
  };
}

export function getRecommendedGames(state, limit = 6) {
  const byGame = state.gameStatistics?.byGame || {};
  const playedIds = Object.keys(byGame).filter((id) => (byGame[id]?.plays || 0) > 0);

  if (!playedIds.length) {
    // Transparent starter picks across genres
    return {
      reason: 'Curated starter picks across originals, puzzles, and reflexes.',
      items: ['orbit-escape', 'pattern-breaker', 'memory-matrix', 'word-detective', 'sudoku-mini', 'reflex-rush']
        .map((id) => GAMES_BY_ID[id])
        .filter(Boolean),
    };
  }

  // Score categories played most
  const catScores = {};
  for (const id of playedIds) {
    const g = GAMES_BY_ID[id];
    if (!g) continue;
    catScores[g.category] = (catScores[g.category] || 0) + (byGame[id]?.plays || 0);
  }
  const topCat = Object.entries(catScores).sort((a, b) => b[1] - a[1])[0]?.[0];

  const unplayed = GAMES.filter((g) => !playedIds.includes(g.id));
  const sorted = [...unplayed, ...GAMES.filter((g) => playedIds.includes(g.id))].sort((a, b) => {
    const aUnplayed = playedIds.includes(a.id) ? 0 : 1;
    const bUnplayed = playedIds.includes(b.id) ? 0 : 1;
    if (bUnplayed !== aUnplayed) return bUnplayed - aUnplayed;
    const aMatch = a.category === topCat ? 1 : 0;
    const bMatch = b.category === topCat ? 1 : 0;
    return bMatch - aMatch;
  });

  return {
    reason: topCat
      ? `Based on your local history in ${topCat} and unexplored games.`
      : 'Unexplored games tailored from your recent sessions.',
    items: sorted.slice(0, limit),
  };
}

export function computeDashboardStats(state) {
  const history = state.gameHistory || [];
  const completed = history.filter((r) => r.completed);
  const byGame = state.gameStatistics?.byGame || {};

  const totalPlays = state.playerProgress?.totalGamesPlayed || 0;
  const totalCompleted = state.playerProgress?.completedGames || 0;
  const totalTimeSec = state.playerProgress?.totalPlaytimeSec || 0;
  const completionRate = totalPlays > 0 ? Math.round((totalCompleted / totalPlays) * 100) : 0;

  const avgScore = completed.length
    ? Math.round(completed.reduce((s, r) => s + (r.adjustedScore || 0), 0) / completed.length)
    : 0;

  const accRuns = completed.filter((r) => typeof r.accuracy === 'number');
  const avgAccuracy = accRuns.length
    ? Math.round(accRuns.reduce((s, r) => s + r.accuracy, 0) / accRuns.length)
    : null;

  const reflexRuns = completed.filter((r) => r.gameId === 'reflex-rush' && r.meta?.avgReactionMs > 0);
  const avgReactionMs = reflexRuns.length
    ? Math.round(reflexRuns.reduce((s, r) => s + r.meta.avgReactionMs, 0) / reflexRuns.length)
    : null;

  const perGameRows = GAMES.map((g) => {
    const s = byGame[g.id];
    return {
      id: g.id,
      name: g.name,
      shortName: g.name.length > 13 ? g.name.slice(0, 12) + '…' : g.name,
      category: g.category,
      plays: s?.plays || 0,
      completions: s?.completions || 0,
      wins: s?.wins || 0,
      bestScore: s?.bestAdjustedScore || 0,
      avgScore: s?.completions ? Math.round((s.totalScore || 0) / s.completions) : 0,
      avgAccuracy: s?.accuracySamples ? Math.round((s.totalAccuracy || 0) / s.accuracySamples) : null,
      playtimeSec: s?.totalPlaytimeSec || 0,
    };
  });

  // Recent score trend (chronological last 12 completed games)
  const trendData = [...completed]
    .slice(0, 12)
    .reverse()
    .map((r, idx) => ({
      index: `#${idx + 1}`,
      game: GAMES_BY_ID[r.gameId]?.name || r.gameId,
      score: r.adjustedScore || 0,
      xp: r.xpEarned || 0,
    }));

  const favoriteGames = [...perGameRows]
    .filter((r) => r.plays > 0)
    .sort((a, b) => b.plays - a.plays)
    .slice(0, 3);

  const bestPerformingGames = [...perGameRows]
    .filter((r) => r.bestScore > 0)
    .sort((a, b) => b.bestScore - a.bestScore)
    .slice(0, 3);

  return {
    totalPlays,
    totalCompleted,
    totalTimeSec,
    completionRate,
    avgScore,
    avgAccuracy,
    avgReactionMs,
    xpEarned: state.playerProgress?.totalXp || 0,
    coinsEarned: state.playerWallet?.lifetimeCoinsEarned || 0,
    perGameRows,
    trendData,
    favoriteGames,
    bestPerformingGames,
  };
}

export function formatDuration(seconds = 0) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return rem > 0 ? `${m}m ${rem}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}
