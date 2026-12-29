import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play,
  Compass,
  Sparkles,
  Trophy,
  Calendar,
  Award,
  CheckCircle2,
  ArrowRight,
  Flame,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { GAMES, GAME_CATEGORIES, GAMES_BY_ID } from '../../constants/games';
import {
  getDailyChallenge,
  getRecentlyPlayedGames,
  getTrendingGames,
  getRecommendedGames,
} from '../../services/analytics/analyticsService';
import { getAchievementStatuses } from '../../services/achievements/achievementService';
import { leaderboardService } from '../../services/leaderboard/leaderboardService';
import { GameCard } from '../../components/cards/GameCard';
import { GameThumbnail } from '../../components/cards/GameThumbnail';
import { Button, Badge, SectionHeader, ProgressBar } from '../../components/common/UIPrimitives';

export function HomePage() {
  const { state, levelData } = useApp();
  const navigate = useNavigate();

  const featuredGame = GAMES_BY_ID['orbit-escape'];
  const originalGames = useMemo(() => GAMES.filter((g) => g.isOriginal), []);
  const recentlyPlayed = useMemo(() => getRecentlyPlayedGames(state, 6), [state]);
  const trending = useMemo(() => getTrendingGames(state, 6), [state]);
  const recommended = useMemo(() => getRecommendedGames(state, 6), [state]);
  const dailyChallenge = useMemo(() => getDailyChallenge(state.dailyChallengeState), [state.dailyChallengeState]);
  const achievementStatuses = useMemo(() => getAchievementStatuses(state), [state]);
  const unlockedCount = achievementStatuses.filter((a) => a.unlocked).length;

  const topScores = useMemo(() => {
    return GAMES.map((g) => ({
      game: g,
      best: leaderboardService.getBestForGame(state.gameLeaderboards, g.id),
    }))
      .filter((row) => row.best)
      .sort((a, b) => b.best.adjustedScore - a.best.adjustedScore)
      .slice(0, 6);
  }, [state.gameLeaderboards]);

  const greetingName = state.playerProfile.nickname ? `, ${state.playerProfile.nickname}` : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-10 space-y-14">
      {/* 1. Featured Game Hero */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-md)]"
        style={{ backgroundImage: 'var(--hero-pattern)' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-6 sm:p-10 lg:p-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="dark">
                <Sparkles size={11} /> Featured Original
              </Badge>
              <Badge tone="accent">{featuredGame.category}</Badge>
              <Badge tone="neutral">{featuredGame.difficulties.join(' · ')}</Badge>
            </div>

            <div>
              <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-[0.12em] mb-1">
                Welcome back{greetingName} · Level {levelData.level} {levelData.title}
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text)] leading-[1.08]">
                {featuredGame.name}
              </h1>
            </div>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed">
              {featuredGame.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="dark" size="lg" onClick={() => navigate(`/play/${featuredGame.id}`)}>
                <Play size={16} fill="currentColor" /> Play Now
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate('/explore')}>
                <Compass size={16} /> Explore All 11
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-lg)] group cursor-pointer"
              onClick={() => navigate(`/play/${featuredGame.id}`)}
            >
              <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-105">
                <GameThumbnail gameId={featuredGame.id} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium">
                <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-sm">Orbital Timing Arcade</span>
                <span className="px-2.5 py-1 rounded-full bg-[var(--accent)]">60 FPS Canvas</span>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 2. Continue Playing */}
      {recentlyPlayed.length > 0 && (
        <section>
          <SectionHeader
            title="Continue Playing"
            subtitle="Jump right back into your most recent sessions."
            action={
              <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>
                View History <ArrowRight size={14} />
              </Button>
            }
          />
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {recentlyPlayed.map(({ game, lastRecord }) => (
              <GameCard
                key={game.id}
                game={game}
                compact
                bestScore={leaderboardService.getBestForGame(state.gameLeaderboards, game.id)?.adjustedScore ?? null}
                lastPlayedLabel={`Last: ${lastRecord.adjustedScore.toLocaleString()} pts (${lastRecord.difficulty})`}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Daily Challenge (No login streak / dark patterns) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-lg">
            <div className="flex items-center gap-2">
              <Badge tone="accent">
                <Calendar size={11} /> Daily Challenge · {dailyChallenge.dateKey}
              </Badge>
              {dailyChallenge.completedToday && (
                <Badge tone="success">
                  <CheckCircle2 size={11} /> Completed Today
                </Badge>
              )}
            </div>
            <h2 className="text-2xl font-bold text-[var(--text)]">
              {dailyChallenge.game.name} — {dailyChallenge.difficulty}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Score at least <strong className="text-[var(--text)]">{dailyChallenge.targetScore.toLocaleString()} adjusted pts</strong> in a completed run to earn a bonus of <strong className="text-[var(--text)]">+{dailyChallenge.bonusXp} XP</strong> and <strong className="text-[var(--text)]">+{dailyChallenge.bonusCoins} coins</strong>.
            </p>
            <div className="pt-1">
              <Button
                variant={dailyChallenge.completedToday ? 'secondary' : 'primary'}
                onClick={() => navigate(`/play/${dailyChallenge.game.id}?difficulty=${dailyChallenge.difficulty}`)}
              >
                <Play size={14} fill="currentColor" />
                {dailyChallenge.completedToday ? 'Play Again' : 'Attempt Challenge'}
              </Button>
            </div>
          </div>
          <div className="w-full sm:w-48 aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--border)] shrink-0">
            <GameThumbnail gameId={dailyChallenge.game.id} />
          </div>
        </div>

        {/* Mini progression snapshot */}
        <div className="lg:col-span-4 card-surface p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">Your Progress</span>
              <Badge tone="accent">Lv {levelData.level}</Badge>
            </div>
            <p className="text-xl font-bold text-[var(--text)]">{levelData.title}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {levelData.xpIntoLevel} / {levelData.xpNeeded} XP to Level {levelData.level + 1}
            </p>
            <ProgressBar value={levelData.progress} className="mt-3" height="h-2.5" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border)] text-xs">
            <div>
              <p className="text-[var(--text-muted)]">Completed</p>
              <p className="text-lg font-bold text-[var(--text)] tabular-nums">{state.playerProgress.completedGames}</p>
            </div>
            <div>
              <p className="text-[var(--text-muted)]">Badges</p>
              <p className="text-lg font-bold text-[var(--text)] tabular-nums">
                {unlockedCount}/{achievementStatuses.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Original Games */}
      <section>
        <SectionHeader
          title="Kova Originals"
          subtitle="Exclusive games crafted specifically for this universe."
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate('/explore?category=Original%20Games')}>
              See Originals <ArrowRight size={14} />
            </Button>
          }
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {originalGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              bestScore={leaderboardService.getBestForGame(state.gameLeaderboards, game.id)?.adjustedScore ?? null}
            />
          ))}
        </div>
      </section>

      {/* 5. Trending Games (Strictly local activity) */}
      <section>
        <SectionHeader
          title={trending.isPersonalized ? 'Most Played By You' : 'Spotlight Collection'}
          subtitle={
            trending.isPersonalized
              ? 'Ranked strictly by your local session activity.'
              : 'Start playing to shape this list with your own local activity.'
          }
          action={
            <Badge tone="neutral">
              <Flame size={11} /> Local Activity
            </Badge>
          }
        />
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {trending.items.map(({ game, plays }) => (
            <GameCard
              key={game.id}
              game={game}
              compact
              bestScore={leaderboardService.getBestForGame(state.gameLeaderboards, game.id)?.adjustedScore ?? null}
              lastPlayedLabel={plays > 0 ? `${plays} session${plays === 1 ? '' : 's'} played` : game.type}
            />
          ))}
        </div>
      </section>

      {/* 6. Browse Categories */}
      <section>
        <SectionHeader
          title="Browse Categories"
          subtitle="Filter the 11-game universe by mood or skill."
        />
        <div className="flex flex-wrap gap-2.5">
          {GAME_CATEGORIES.map((cat) => {
            const count =
              cat === 'All Games'
                ? GAMES.length
                : cat === 'Original Games'
                ? GAMES.filter((g) => g.isOriginal).length
                : GAMES.filter((g) => g.category === cat || g.tags.includes(cat)).length;
            return (
              <button
                key={cat}
                onClick={() => navigate(`/explore?category=${encodeURIComponent(cat)}`)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]/50 text-sm font-medium text-[var(--text)] transition-all cursor-pointer"
              >
                <span>{cat}</span>
                <span className="text-xs text-[var(--text-muted)] bg-[var(--bg-subtle)] px-2 py-0.5 rounded-full">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 7. Recommended For You */}
      <section>
        <SectionHeader
          title="Recommended For You"
          subtitle={recommended.reason}
          action={
            <Button variant="ghost" size="sm" onClick={() => navigate('/explore')}>
              Explore All <ArrowRight size={14} />
            </Button>
          }
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommended.items.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              bestScore={leaderboardService.getBestForGame(state.gameLeaderboards, game.id)?.adjustedScore ?? null}
            />
          ))}
        </div>
      </section>

      {/* 8. Top Scores & 9. Your Achievements */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Trophy size={18} className="text-[var(--warning)]" /> Top Personal Scores
            </h2>
            <Button variant="ghost" size="xs" onClick={() => navigate('/leaderboards')}>
              Leaderboards →
            </Button>
          </div>
          {topScores.length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)] py-8 text-center">
              No personal bests yet. Complete any game to plant your first local record.
            </p>
          ) : (
            <div className="space-y-2.5">
              {topScores.map(({ game, best }) => (
                <button
                  key={game.id}
                  onClick={() => navigate(`/play/${game.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-[var(--surface-muted)] hover:bg-[var(--bg-subtle)] border border-[var(--border)] transition-colors cursor-pointer text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{game.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">{best.difficulty} · {best.nickname}</p>
                  </div>
                  <span className="text-base font-bold text-[var(--text)] tabular-nums">
                    {best.adjustedScore.toLocaleString()} {game.scoreUnit}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--text)] flex items-center gap-2">
              <Award size={18} className="text-[var(--accent)]" /> Your Achievements
            </h2>
            <Button variant="ghost" size="xs" onClick={() => navigate('/achievements')}>
              View All ({unlockedCount}/{achievementStatuses.length}) →
            </Button>
          </div>
          <div className="space-y-3">
            {achievementStatuses.slice(0, 4).map((ach) => (
              <div
                key={ach.id}
                className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-[var(--text)]">{ach.name}</span>
                  <Badge tone={ach.unlocked ? 'success' : 'neutral'} className="text-[10px]">
                    {ach.unlocked ? 'Unlocked' : `${ach.currentValue}/${ach.target}`}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mb-2">{ach.description}</p>
                <ProgressBar
                  value={ach.progressPct}
                  height="h-1.5"
                  color={ach.unlocked ? 'var(--success)' : 'var(--accent)'}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
