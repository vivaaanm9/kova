import React, { useMemo, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { GAMES } from '../../constants/games';
import { DIFFICULTY_LEVELS } from '../../constants/progression';
import { useApp } from '../../contexts/AppContext';
import { formatDuration } from '../../services/analytics/analyticsService';
import { Badge, Button, EmptyState } from '../../components/common/UIPrimitives';
import { useNavigate } from 'react-router-dom';

export function HistoryPage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [gameFilter, setGameFilter] = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');

  const records = useMemo(() => {
    const now = Date.now();
    let list = (state.gameHistory || []).filter((r) => {
      if (gameFilter !== 'All' && r.gameId !== gameFilter) return false;
      if (diffFilter !== 'All' && r.difficulty !== diffFilter) return false;
      if (dateFilter !== 'All') {
        const ageMs = now - new Date(r.completedAt).getTime();
        if (dateFilter === 'today' && ageMs > 86400000) return false;
        if (dateFilter === 'week' && ageMs > 7 * 86400000) return false;
      }
      return true;
    });

    if (sortBy === 'score') {
      list = [...list].sort((a, b) => (b.adjustedScore || 0) - (a.adjustedScore || 0));
    } else {
      list = [...list].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    }
    return list;
  }, [state.gameHistory, gameFilter, diffFilter, dateFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Game History</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Complete chronological log of your sessions, rewards, and power-up usage.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-wrap items-center gap-3">
        <select
          value={gameFilter}
          onChange={(e) => setGameFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] outline-none cursor-pointer"
        >
          <option value="All">All Games</option>
          {GAMES.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] outline-none cursor-pointer"
        >
          <option value="All">All Difficulties</option>
          {DIFFICULTY_LEVELS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] outline-none cursor-pointer"
        >
          <option value="All">Any Date</option>
          <option value="today">Last 24 Hours</option>
          <option value="week">Last 7 Days</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] outline-none cursor-pointer"
        >
          <option value="date">Sort: Most Recent</option>
          <option value="score">Sort: Highest Score</option>
        </select>

        {(gameFilter !== 'All' || diffFilter !== 'All' || dateFilter !== 'All') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setGameFilter('All');
              setDiffFilter('All');
              setDateFilter('All');
            }}
          >
            <RotateCcw size={13} /> Clear
          </Button>
        )}
      </div>

      {records.length === 0 ? (
        <EmptyState
          icon={History}
          title="No game sessions match"
          description="Once you complete or finish games, each run appears here with full scoring and reward details."
          action={<Button variant="primary" onClick={() => navigate('/explore')}>Play a Game</Button>}
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--surface-muted)] text-xs uppercase tracking-[0.06em] text-[var(--text-muted)]">
                <tr>
                  <th className="px-6 py-3 font-semibold">Game</th>
                  <th className="px-4 py-3 font-semibold">Date & Time</th>
                  <th className="px-4 py-3 font-semibold">Difficulty</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Score</th>
                  <th className="px-4 py-3 font-semibold text-right">Duration</th>
                  <th className="px-4 py-3 font-semibold text-right">Rewards</th>
                  <th className="px-6 py-3 font-semibold text-center">Power-Ups</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-[var(--surface-muted)]/60">
                    <td className="px-6 py-3 font-semibold text-[var(--text)]">{r.gameName}</td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {new Date(r.completedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3"><Badge tone="neutral">{r.difficulty}</Badge></td>
                    <td className="px-4 py-3">
                      <Badge tone={r.completed ? (r.won ? 'success' : 'warning') : 'neutral'}>
                        {r.completed ? (r.won ? 'Victory' : 'Completed') : 'Incomplete'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{r.adjustedScore.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">{formatDuration(r.durationSec)}</td>
                    <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums">
                      +{r.xpEarned} XP · +{r.coinsEarned}
                    </td>
                    <td className="px-6 py-3 text-center">
                      {r.powerUpsUsed?.length > 0 ? (
                        <Badge tone="warning">{r.powerUpsUsed.length}</Badge>
                      ) : (
                        <span className="text-xs text-[var(--text-muted)]">None</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
