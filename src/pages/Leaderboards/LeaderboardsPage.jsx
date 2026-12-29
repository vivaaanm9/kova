import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Play, Info } from 'lucide-react';
import { GAMES, GAMES_BY_ID } from '../../constants/games';
import { DIFFICULTY_LEVELS } from '../../constants/progression';
import { useApp } from '../../contexts/AppContext';
import { leaderboardService } from '../../services/leaderboard/leaderboardService';
import { formatDuration } from '../../services/analytics/analyticsService';
import { Badge, Button, EmptyState } from '../../components/common/UIPrimitives';

export function LeaderboardsPage() {
  const { state } = useApp();
  const navigate = useNavigate();
  const [selectedGameId, setSelectedGameId] = useState(GAMES[0].id);
  const [difficulty, setDifficulty] = useState('All');
  const [scoreView, setScoreView] = useState('adjusted');

  const selectedGame = GAMES_BY_ID[selectedGameId];
  const entries = useMemo(
    () => leaderboardService.getEntries(state.gameLeaderboards, selectedGameId, { difficulty, scoreView }),
    [state.gameLeaderboards, selectedGameId, difficulty, scoreView]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Local Leaderboards</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Personal high scores stored locally in this browser — transparently separating raw and power-up adjusted scores.
          </p>
        </div>
        <Badge tone="info" className="self-start md:self-auto">
          <Info size={12} /> Local Records Only (Offline Ready)
        </Badge>
      </div>

      {/* Game Selector */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {GAMES.map((g) => (
          <button
            key={g.id}
            onClick={() => setSelectedGameId(g.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
              selectedGameId === g.id
                ? 'bg-[var(--text)] text-[var(--surface)]'
                : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...DIFFICULTY_LEVELS].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                difficulty === d
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)] text-xs font-semibold">
            <button
              onClick={() => setScoreView('adjusted')}
              className={`px-3 py-1 rounded-lg cursor-pointer ${
                scoreView === 'adjusted' ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm' : 'text-[var(--text-secondary)]'
              }`}
            >
              Adjusted Score
            </button>
            <button
              onClick={() => setScoreView('raw')}
              className={`px-3 py-1 rounded-lg cursor-pointer ${
                scoreView === 'raw' ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm' : 'text-[var(--text-secondary)]'
              }`}
            >
              Raw Score
            </button>
          </div>
          <Button variant="primary" size="sm" onClick={() => navigate(`/play/${selectedGameId}`)}>
            <Play size={13} fill="currentColor" /> Play
          </Button>
        </div>
      </div>

      {/* Table */}
      {entries.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={`No ${difficulty === 'All' ? '' : difficulty + ' '}records for ${selectedGame.name}`}
          description="Complete a game to claim the top local ranking slot."
          action={<Button variant="primary" onClick={() => navigate(`/play/${selectedGameId}`)}>Play {selectedGame.name}</Button>}
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--surface-muted)] text-xs uppercase tracking-[0.06em] text-[var(--text-muted)]">
                <tr>
                  <th className="px-6 py-3 font-semibold w-16">Rank</th>
                  <th className="px-4 py-3 font-semibold">Player</th>
                  <th className="px-4 py-3 font-semibold">Difficulty</th>
                  <th className="px-4 py-3 font-semibold text-right">Raw Score</th>
                  <th className="px-4 py-3 font-semibold text-center">Power-Ups</th>
                  <th className="px-4 py-3 font-semibold text-right">Adjusted</th>
                  <th className="px-4 py-3 font-semibold text-right">Time</th>
                  <th className="px-6 py-3 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {entries.map((e, i) => (
                  <tr key={e.id} className="hover:bg-[var(--surface-muted)]/60">
                    <td className="px-6 py-3 font-bold text-[var(--text)] tabular-nums">
                      {i === 0 ? '🥇 1' : i === 1 ? '🥈 2' : i === 2 ? '🥉 3' : i + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[var(--text)]">{e.nickname || 'Player'}</td>
                    <td className="px-4 py-3"><Badge tone="neutral">{e.difficulty}</Badge></td>
                    <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                      {e.rawScore.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {e.powerUpsUsed?.length > 0 ? (
                        <Badge tone="warning">
                          {e.powerUpsUsed.length} (−{e.adjustmentPct}%)
                        </Badge>
                      ) : (
                        <Badge tone="success">Clean</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[var(--text)] tabular-nums">
                      {e.adjustedScore.toLocaleString()} {selectedGame.scoreUnit}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[var(--text-secondary)]">
                      {formatDuration(e.durationSec)}
                    </td>
                    <td className="px-6 py-3 text-right text-xs text-[var(--text-muted)]">
                      {new Date(e.completedAt).toLocaleDateString()}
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
