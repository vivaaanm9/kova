import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Coins,
  Award,
  Clock,
  CheckCircle2,
  Trophy,
  BarChart3,
  History,
  Save,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { computeDashboardStats, formatDuration } from '../../services/analytics/analyticsService';
import { getAchievementStatuses } from '../../services/achievements/achievementService';
import { Button, Badge, ProgressBar } from '../../components/common/UIPrimitives';

export function ProfilePage() {
  const { state, levelData, updateNickname, saveProgressManually, pushToast } = useApp();
  const [nickname, setNickname] = useState(state.playerProfile.nickname || '');
  const navigate = useNavigate();

  const stats = useMemo(() => computeDashboardStats(state), [state]);
  const achievements = useMemo(() => getAchievementStatuses(state), [state]);
  const unlockedRecent = achievements
    .filter((a) => a.unlocked)
    .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
    .slice(0, 4);

  const handleSaveNickname = (e) => {
    e.preventDefault();
    updateNickname(nickname);
    pushToast('Player nickname updated.', 'success');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      {/* Minimalist Profile Header — NO avatars per spec */}
      <div className="card-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">Level {levelData.level}</Badge>
            <Badge tone="neutral">{levelData.title}</Badge>
          </div>
          <h1 className="text-3xl font-bold text-[var(--text)]">
            {state.playerProfile.nickname || 'Guest Player'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {levelData.totalXp.toLocaleString()} Lifetime XP · {levelData.xpIntoLevel} / {levelData.xpNeeded} XP to Level {levelData.level + 1}
          </p>
          <div className="max-w-md pt-1">
            <ProgressBar value={levelData.progress} height="h-2.5" />
          </div>
        </div>

        <form onSubmit={handleSaveNickname} className="w-full md:w-72 space-y-2">
          <label htmlFor="profile-nick" className="block text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Edit Nickname
          </label>
          <div className="flex gap-2">
            <input
              id="profile-nick"
              type="text"
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Optional nickname"
              className="flex-1 min-w-0 px-3.5 py-2 rounded-[var(--radius-control)] bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
            />
            <Button type="submit" variant="dark" size="sm">Update</Button>
          </div>
          <Button type="button" variant="ghost" size="xs" onClick={() => saveProgressManually()} className="px-0">
            <Save size={13} /> Save progress locally
          </Button>
        </form>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Available Coins', value: state.playerWallet.coins.toLocaleString(), icon: Coins, color: 'var(--warning)' },
          { label: 'Games Completed', value: stats.totalCompleted, icon: CheckCircle2, color: 'var(--success)' },
          { label: 'Total Playtime', value: formatDuration(stats.totalTimeSec), icon: Clock, color: 'var(--info)' },
          { label: 'Total XP', value: levelData.totalXp.toLocaleString(), icon: Sparkles, color: 'var(--accent)' },
        ].map((kpi) => (
          <div key={kpi.label} className="card-surface p-5">
            <kpi.icon size={18} style={{ color: kpi.color }} className="mb-2" />
            <p className="text-2xl font-bold text-[var(--text)] tabular-nums">{kpi.value}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Quick navigation links to deep views */}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" size="sm" onClick={() => navigate('/statistics')}>
          <BarChart3 size={14} /> Full Statistics Dashboard
        </Button>
        <Button variant="secondary" size="sm" onClick={() => navigate('/achievements')}>
          <Award size={14} /> All Achievements
        </Button>
        <Button variant="secondary" size="sm" onClick={() => navigate('/history')}>
          <History size={14} /> Game History
        </Button>
      </div>

      {/* Favorites & Best Performing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card-surface p-6">
          <h2 className="text-lg font-semibold text-[var(--text)] mb-3">Favourite Games</h2>
          {stats.favoriteGames.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] py-6 text-center">Play a few games to see your favourites here.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.favoriteGames.map((g) => (
                <button
                  key={g.id}
                  onClick={() => navigate(`/play/${g.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[var(--surface-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{g.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{g.category}</p>
                  </div>
                  <Badge tone="neutral">{g.plays} plays</Badge>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <h2 className="text-lg font-semibold text-[var(--text)] mb-3 flex items-center gap-2">
            <Trophy size={16} className="text-[var(--warning)]" /> Best-Performing Games
          </h2>
          {stats.bestPerformingGames.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] py-6 text-center">Complete a run to log your top scores.</p>
          ) : (
            <div className="space-y-2.5">
              {stats.bestPerformingGames.map((g) => (
                <button
                  key={g.id}
                  onClick={() => navigate(`/play/${g.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[var(--surface-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{g.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">Avg {g.avgScore.toLocaleString()} pts</p>
                  </div>
                  <span className="font-bold text-sm text-[var(--text)] tabular-nums">{g.bestScore.toLocaleString()}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Achievements */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-[var(--text)]">Recent Achievements</h2>
          <Button variant="ghost" size="xs" onClick={() => navigate('/achievements')}>View All →</Button>
        </div>
        {unlockedRecent.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)] py-6 text-center">No badges unlocked yet — complete a game to earn your first spark.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {unlockedRecent.map((a) => (
              <div key={a.id} className="p-3.5 rounded-xl bg-[var(--success-soft)]/60 border border-[var(--border)] flex items-start gap-3">
                <Award size={18} className="text-[var(--success)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text)]">{a.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
