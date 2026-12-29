import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { GAMES } from '../../constants/games';
import { useApp } from '../../contexts/AppContext';
import { leaderboardService } from '../../services/leaderboard/leaderboardService';
import { GameCard } from '../../components/cards/GameCard';
import { EmptyState, Button } from '../../components/common/UIPrimitives';

const QUICK_FILTERS = [
  'All Games',
  'Recently Played',
  'Original Games',
  'Brain and IQ',
  'Arcade',
  'Puzzle',
  'Reflex',
  'Word Games',
  'Sports',
  'Classic',
  'Educational',
];

export function ExplorePage() {
  const { state } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(searchParams.get('category') || 'All Games');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && QUICK_FILTERS.includes(paramCat)) {
      setActiveFilter(paramCat);
    }
  }, [searchParams]);

  const recentIds = useMemo(() => new Set((state.gameHistory || []).map((r) => r.gameId)), [state.gameHistory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = GAMES.filter((g) => {
      const filterOk =
        activeFilter === 'All Games'
          ? true
          : activeFilter === 'Recently Played'
          ? recentIds.has(g.id)
          : activeFilter === 'Original Games'
          ? g.isOriginal
          : g.category === activeFilter || g.tags.includes(activeFilter);
      if (!filterOk) return false;
      if (!q) return true;
      return (
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.type.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q) ||
        g.tags.some((t) => t.toLowerCase().includes(q)) ||
        g.difficulties.some((d) => d.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'played') {
      list = [...list].sort(
        (a, b) =>
          (state.gameStatistics?.byGame?.[b.id]?.plays || 0) -
          (state.gameStatistics?.byGame?.[a.id]?.plays || 0)
      );
    } else {
      list = [...list].sort((a, b) => (b.featuredWeight || 0) - (a.featuredWeight || 0));
    }
    return list;
  }, [query, activeFilter, sortBy, recentIds, state.gameStatistics]);

  const selectFilter = (f) => {
    setActiveFilter(f);
    const next = new URLSearchParams(searchParams);
    if (f === 'All Games') next.delete('category');
    else next.set('category', f);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Explore Games</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            All 11 playable games — filter by genre, original craft, or recent activity.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, type, difficulty…"
              className="pl-10 pr-4 py-2.5 w-full sm:w-64 rounded-[var(--radius-control)] bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] outline-none"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-2.5 rounded-[var(--radius-control)] bg-[var(--surface)] border border-[var(--border)] text-sm">
            <SlidersHorizontal size={15} className="text-[var(--text-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort games"
              className="bg-transparent text-sm text-[var(--text)] outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="name">Sort: A–Z</option>
              <option value="played">Sort: Most Played</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {QUICK_FILTERS.map((cat) => (
          <button
            key={cat}
            onClick={() => selectFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all cursor-pointer ${
              activeFilter === cat
                ? 'bg-[var(--text)] text-[var(--surface)]'
                : 'bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching games found"
          description={
            activeFilter === 'Recently Played'
              ? 'You haven’t played any games yet. Switch to All Games to start your first run.'
              : `No games matched “${query}” in ${activeFilter}.`
          }
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setQuery('');
                selectFilter('All Games');
              }}
            >
              <RotateCcw size={14} /> Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              bestScore={leaderboardService.getBestForGame(state.gameLeaderboards, game.id)?.adjustedScore ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
