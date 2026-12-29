import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { BarChart3, Clock, Target, Zap, Coins, Sparkles, CheckCircle2, Trophy } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { computeDashboardStats, formatDuration } from '../../services/analytics/analyticsService';
import { EmptyState, Badge } from '../../components/common/UIPrimitives';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/UIPrimitives';

export function StatisticsPage() {
  const { state, levelData } = useApp();
  const navigate = useNavigate();
  const stats = useMemo(() => computeDashboardStats(state), [state]);

  const activeGames = stats.perGameRows.filter((r) => r.plays > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Statistics Dashboard</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Every metric below is calculated live from your locally stored session history.
        </p>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Played', value: stats.totalPlays, icon: BarChart3, color: 'var(--accent)' },
          { label: 'Completed Games', value: `${stats.totalCompleted} (${stats.completionRate}%)`, icon: CheckCircle2, color: 'var(--success)' },
          { label: 'Time Played', value: formatDuration(stats.totalTimeSec), icon: Clock, color: 'var(--info)' },
          { label: 'Average Score', value: stats.avgScore.toLocaleString(), icon: Trophy, color: 'var(--warning)' },
          { label: 'Average Accuracy', value: stats.avgAccuracy != null ? `${stats.avgAccuracy}%` : '—', icon: Target, color: 'var(--accent)' },
          { label: 'Avg Reaction Time', value: stats.avgReactionMs != null ? `${stats.avgReactionMs} ms` : '—', icon: Zap, color: 'var(--success)' },
          { label: 'Highest Level', value: `Lv ${levelData.level}`, icon: Sparkles, color: 'var(--accent)' },
          { label: 'Lifetime Coins', value: stats.coinsEarned.toLocaleString(), icon: Coins, color: 'var(--warning)' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-5">
            <kpi.icon size={17} style={{ color: kpi.color }} className="mb-2" />
            <p className="text-xl sm:text-2xl font-bold text-[var(--text)] tabular-nums">{kpi.value}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {stats.totalCompleted === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics data yet"
          description="Complete your first game to unlock live score progression charts, accuracy breakdowns, and per-game personal best comparisons."
          action={<Button variant="primary" onClick={() => navigate('/explore')}>Browse Games</Button>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Score Trend */}
            <div className="card-surface p-6">
              <h2 className="text-base font-semibold text-[var(--text)] mb-1">Recent Score Progression</h2>
              <p className="text-xs text-[var(--text-secondary)] mb-4">Adjusted score across your last {stats.trendData.length} completed runs.</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.trendData}>
                    <defs>
                      <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="index" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        borderRadius: '12px',
                        color: 'var(--text)',
                        fontSize: '12px',
                      }}
                    />
                    <Area type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2.5} fill="url(#scoreGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Best Score by Game */}
            <div className="card-surface p-6">
              <h2 className="text-base font-semibold text-[var(--text)] mb-1">Best Score by Game</h2>
              <p className="text-xs text-[var(--text-secondary)] mb-4">Highest adjusted score recorded for each played game.</p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeGames}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="shortName" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={50} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        borderRadius: '12px',
                        color: 'var(--text)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="bestScore" name="Best Score" fill="var(--accent)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Per-game Breakdown Table */}
          <div className="card-surface overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--border)]">
              <h2 className="text-base font-semibold text-[var(--text)]">Game-by-Game Breakdown</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[var(--surface-muted)] text-xs uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Game</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold text-right">Plays</th>
                    <th className="px-4 py-3 font-semibold text-right">Completed</th>
                    <th className="px-4 py-3 font-semibold text-right">Best Score</th>
                    <th className="px-4 py-3 font-semibold text-right">Avg Score</th>
                    <th className="px-4 py-3 font-semibold text-right">Accuracy</th>
                    <th className="px-6 py-3 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {stats.perGameRows.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--surface-muted)]/60 transition-colors">
                      <td className="px-6 py-3 font-semibold text-[var(--text)]">{row.name}</td>
                      <td className="px-4 py-3"><Badge tone="neutral">{row.category}</Badge></td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.plays}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.completions}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{row.bestScore.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.avgScore.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right tabular-nums">{row.avgAccuracy != null ? `${row.avgAccuracy}%` : '—'}</td>
                      <td className="px-6 py-3 text-right tabular-nums text-[var(--text-secondary)]">{formatDuration(row.playtimeSec)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
