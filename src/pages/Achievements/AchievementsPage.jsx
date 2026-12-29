import React, { useMemo, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { Award, Lock, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { ACHIEVEMENT_CATEGORIES } from '../../constants/achievements';
import { getAchievementStatuses } from '../../services/achievements/achievementService';
import { Badge, ProgressBar } from '../../components/common/UIPrimitives';

export function AchievementsPage() {
  const { state } = useApp();
  const [category, setCategory] = useState('All');

  const all = useMemo(() => getAchievementStatuses(state), [state]);
  const unlockedCount = all.filter((a) => a.unlocked).length;

  const filtered = useMemo(
    () => (category === 'All' ? all : all.filter((a) => a.category === category)),
    [all, category]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--text)] tracking-tight">Achievements</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Each milestone unlocks once per profile and awards bonus XP & coins.
          </p>
        </div>
        <div className="card-surface px-4 py-2.5 flex items-center gap-3">
          <Award size={18} className="text-[var(--accent)]" />
          <div className="text-sm font-bold text-[var(--text)]">
            {unlockedCount} / {all.length} Unlocked
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {ACHIEVEMENT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
              category === cat
                ? 'bg-[var(--text)] text-[var(--surface)]'
                : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ach) => {
          const Icon = LucideIcons[ach.icon] || Award;
          return (
            <div
              key={ach.id}
              className={`card-surface p-5 flex flex-col gap-3 ${ach.unlocked ? 'border-[var(--accent)]/40' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    ach.unlocked
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {ach.unlocked ? <Icon size={20} /> : <Lock size={18} />}
                </div>
                <Badge tone={ach.unlocked ? 'success' : 'neutral'}>
                  {ach.unlocked ? (
                    <>
                      <CheckCircle2 size={11} /> Unlocked
                    </>
                  ) : (
                    ach.category
                  )}
                </Badge>
              </div>

              <div>
                <h3 className="text-base font-semibold text-[var(--text)]">{ach.name}</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{ach.description}</p>
              </div>

              <div className="mt-auto pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>Progress: {ach.currentValue} / {ach.target}</span>
                  <span className="font-semibold text-[var(--text)]">
                    +{ach.rewardCoins} coins{ach.rewardXp > 0 ? ` · +${ach.rewardXp} XP` : ''}
                  </span>
                </div>
                <ProgressBar
                  value={ach.progressPct}
                  height="h-1.5"
                  color={ach.unlocked ? 'var(--success)' : 'var(--accent)'}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
