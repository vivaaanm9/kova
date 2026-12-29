/**
 * Local per-game & per-difficulty leaderboard service.
 * Explicitly labeled as local records — never fabricates online rankings.
 * Modular interface ready for backend API swap.
 */
const MAX_ENTRIES_PER_GAME = 40;

export const leaderboardService = {
  recordEntry(leaderboards, entry) {
    const next = { ...(leaderboards || {}) };
    const list = Array.isArray(next[entry.gameId]) ? [...next[entry.gameId]] : [];
    list.push(entry);
    list.sort((a, b) => {
      if (b.adjustedScore !== a.adjustedScore) return b.adjustedScore - a.adjustedScore;
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });
    next[entry.gameId] = list.slice(0, MAX_ENTRIES_PER_GAME);
    return next;
  },

  getEntries(leaderboards, gameId, { difficulty = 'All', scoreView = 'adjusted' } = {}) {
    const rawList = Array.isArray(leaderboards?.[gameId]) ? leaderboards[gameId] : [];
    const filtered = difficulty === 'All' ? rawList : rawList.filter((e) => e.difficulty === difficulty);
    return [...filtered].sort((a, b) => {
      const av = scoreView === 'raw' ? a.rawScore : a.adjustedScore;
      const bv = scoreView === 'raw' ? b.rawScore : b.adjustedScore;
      return bv - av;
    });
  },

  getBestForGame(leaderboards, gameId, difficulty = null) {
    const list = Array.isArray(leaderboards?.[gameId]) ? leaderboards[gameId] : [];
    const filtered = difficulty ? list.filter((e) => e.difficulty === difficulty) : list;
    if (!filtered.length) return null;
    return filtered.reduce((best, cur) => (cur.adjustedScore > best.adjustedScore ? cur : best), filtered[0]);
  },
};
