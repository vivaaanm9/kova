import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pause,
  Play,
  RotateCcw,
  Home,
  Volume2,
  VolumeX,
  HelpCircle,
  Coins,
  Sparkles,
  Trophy,
  Clock,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import { Button, Badge, Modal } from '../common/UIPrimitives';
import { DIFFICULTY_LEVELS } from '../../constants/progression';
import { formatDuration } from '../../services/analytics/analyticsService';

export function DifficultySelector({ value, onChange, difficulties = DIFFICULTY_LEVELS, disabled = false }) {
  return (
    <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border)]">
      {difficulties.map((d) => {
        const active = value === d;
        return (
          <button
            key={d}
            type="button"
            disabled={disabled}
            onClick={() => onChange(d)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
              active
                ? 'bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            {d}
          </button>
        );
      })}
    </div>
  );
}

export function GameHUD({
  game,
  score = 0,
  timerDisplay = '0s',
  timerLabel = 'Time',
  progressLabel = null,
  extraBadges = null,
  powerUpsUsedCount = 0,
  isPaused = false,
  onPause,
  onOpenTutorial,
  onExit,
  isMuted = false,
  onToggleMute,
  playerCoins = 0,
}) {
  return (
    <div className="card-surface px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onExit}
          aria-label="Back to home"
          className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
        >
          <ArrowLeft size={17} />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-semibold text-[var(--text)] truncate">{game.name}</h1>
            {game.isOriginal && <Badge tone="accent" className="text-[10px] py-0.5 px-1.5 hidden sm:inline-flex">Original</Badge>}
          </div>
          {progressLabel && <p className="text-xs text-[var(--text-secondary)] truncate">{progressLabel}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)] font-semibold">Score</span>
          <span className="text-sm font-bold text-[var(--text)] tabular-nums">{Math.round(score).toLocaleString()}</span>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center gap-1.5">
          <Clock size={13} className="text-[var(--text-muted)]" />
          <span className="text-[11px] text-[var(--text-muted)] hidden sm:inline">{timerLabel}</span>
          <span className="text-sm font-semibold text-[var(--text)] tabular-nums">{timerDisplay}</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text)]">
          <Coins size={13} className="text-[var(--warning)]" /> {playerCoins}
        </div>

        {powerUpsUsedCount > 0 && (
          <Badge tone="warning" className="text-[11px]">
            {powerUpsUsedCount} Power-Up (-{Math.min(40, powerUpsUsedCount * 8)}%)
          </Badge>
        )}

        {extraBadges}

        <div className="flex items-center gap-1">
          <button
            onClick={onOpenTutorial}
            title="How to play"
            aria-label="How to play"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
          >
            <HelpCircle size={17} />
          </button>
          <button
            onClick={onToggleMute}
            title={isMuted ? 'Unmute' : 'Mute'}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)] cursor-pointer"
          >
            {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
          <button
            onClick={onPause}
            title={isPaused ? 'Resume' : 'Pause'}
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--text)] text-[var(--surface)] text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            {isPaused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
            <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function PowerUpBar({ powerUps = [], inventory = {}, coins = 0, onTrigger, disabled = false }) {
  if (!powerUps.length) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
      {powerUps.map((pu) => {
        const charges = inventory[pu.id] || 0;
        const canAfford = charges > 0 || coins >= pu.cost;
        return (
          <button
            key={pu.id}
            type="button"
            disabled={disabled || !canAfford}
            onClick={() => onTrigger(pu)}
            title={`${pu.description} (Transparent -8% score adjustment per use)`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-all"
          >
            <Sparkles size={13} className="text-[var(--accent)]" />
            <span className="font-semibold">{pu.name}</span>
            <span className="px-1.5 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[11px] font-semibold">
              {charges > 0 ? `${charges} free` : `${pu.cost} coins`}
            </span>
          </button>
        );
      })}
      <span className="text-[11px] text-[var(--text-muted)] w-full text-center mt-0.5">
        Power-ups apply a transparent −8% adjustment to ranked leaderboard score.
      </span>
    </div>
  );
}

export function PauseOverlay({ open, onResume, onRestart, onExit }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-30 flex items-center justify-center rounded-[var(--radius-card)] bg-[var(--bg)]/82 backdrop-blur-md p-6"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            className="card-surface p-7 max-w-xs w-full text-center shadow-[var(--shadow-lg)]"
          >
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mb-3">
              <Pause size={22} />
            </div>
            <h3 className="text-xl font-bold text-[var(--text)]">Paused</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Timers and game motion are frozen safely.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button variant="primary" onClick={onResume} className="w-full">
                <Play size={15} fill="currentColor" /> Resume Game
              </Button>
              <Button variant="secondary" onClick={onRestart} className="w-full">
                <RotateCcw size={15} /> Restart
              </Button>
              <Button variant="ghost" onClick={onExit} className="w-full">
                <Home size={15} /> Exit to Home
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function TutorialModal({ open, game, onStart, onClose }) {
  if (!game) return null;
  const tut = game.tutorial;

  return (
    <Modal open={open} onClose={onClose} title={`How to Play ${game.name}`} subtitle={game.type} maxWidth="max-w-lg">
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-[var(--accent-soft)]/70 border border-[var(--border)]">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)] mb-1">Objective</p>
          <p className="text-sm text-[var(--text)] leading-relaxed">{tut.objective}</p>
        </div>

        <div className="space-y-2.5">
          {tut.steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]"
            >
              <span className="w-6 h-6 rounded-full bg-[var(--text)] text-[var(--surface)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-[var(--text)]">{step}</p>
            </motion.div>
          ))}
        </div>

        <div className="text-xs text-[var(--text-secondary)] bg-[var(--bg-subtle)] rounded-xl p-3 space-y-1">
          <p><strong className="text-[var(--text)]">Controls:</strong> {game.controls}</p>
          <p><strong className="text-[var(--text)]">Pro Tip:</strong> {tut.tip}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose}>Skip</Button>
          <Button variant="primary" onClick={onStart}>
            <Play size={14} fill="currentColor" /> Got It, Let’s Play
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function ResultsModal({ result, game, onReplay, onExit }) {
  if (!result) return null;
  const { record, scoring, rewards, rating, isPersonalBest, isDailyHit, unlockedAchievements } = result;
  const isVictory = record.completed && record.won;
  const isDefeat = record.completed && !record.won;

  return (
    <Modal open={Boolean(result)} onClose={onExit} maxWidth="max-w-lg" hideClose>
      <div className="text-center">
        <div
          className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
            isVictory
              ? 'bg-[var(--success-soft)] text-[var(--success)]'
              : isDefeat
              ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
          }`}
        >
          {isVictory ? <CheckCircle2 size={28} /> : isDefeat ? <XCircle size={28} /> : <ShieldAlert size={28} />}
        </div>

        <div className="flex items-center justify-center gap-2 mb-1">
          <Badge tone={isVictory ? 'success' : isDefeat ? 'danger' : 'neutral'}>
            {isVictory ? 'Victory' : isDefeat ? 'Run Complete' : 'Incomplete Attempt'}
          </Badge>
          {isPersonalBest && record.completed && (
            <Badge tone="warning">
              <Trophy size={11} /> Personal Best
            </Badge>
          )}
          {isDailyHit && <Badge tone="accent">Daily Challenge Cleared</Badge>}
        </div>

        <h3 className="text-2xl font-bold text-[var(--text)] mt-1">{game?.name}</h3>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {record.difficulty} · {record.mode} · Rating {rating.grade} ({rating.label})
        </p>

        {/* Main metrics */}
        <div className="grid grid-cols-3 gap-2.5 mt-5">
          <div className="p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)] font-semibold">Final Score</p>
            <p className="text-xl font-bold text-[var(--text)] mt-0.5 tabular-nums">
              {scoring.adjustedScore.toLocaleString()}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)] font-semibold">Accuracy</p>
            <p className="text-xl font-bold text-[var(--text)] mt-0.5 tabular-nums">
              {record.accuracy != null ? `${record.accuracy}%` : '—'}
            </p>
          </div>
          <div className="p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
            <p className="text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)] font-semibold">Time</p>
            <p className="text-xl font-bold text-[var(--text)] mt-0.5 tabular-nums">
              {formatDuration(record.durationSec)}
            </p>
          </div>
        </div>

        {/* Transparent score adjustment breakdown */}
        {scoring.powerUpsUsed.length > 0 && (
          <div className="mt-3 p-3 rounded-xl bg-[var(--warning-soft)] border border-[var(--border)] text-left text-xs text-[var(--text)]">
            <p className="font-semibold mb-1">Transparent Score Adjustment</p>
            <div className="flex justify-between">
              <span>Raw score</span>
              <span className="font-semibold tabular-nums">{scoring.rawScore.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[var(--warning)]">
              <span>Power-ups used ({scoring.powerUpsUsed.length}, −{scoring.adjustmentPct}%)</span>
              <span className="font-semibold tabular-nums">−{scoring.penaltyPoints.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--border)] pt-1 mt-1 font-bold">
              <span>Adjusted leaderboard score</span>
              <span className="tabular-nums">{scoring.adjustedScore.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Rewards summary */}
        <div className="mt-3 p-4 rounded-2xl bg-[var(--accent-soft)]/60 border border-[var(--border)] text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              Rewards Earned
            </span>
            <span className="text-xs font-bold text-[var(--text)]">
              +{rewards.xpEarned} XP · +{rewards.coinsEarned} Coins
            </span>
          </div>
          {rewards.eligible ? (
            <div className="space-y-1 text-xs text-[var(--text-secondary)]">
              {rewards.breakdown.map((b, i) => (
                <div key={i} className="flex justify-between">
                  <span>{b.label}</span>
                  <span className="font-medium text-[var(--text)]">
                    +{b.xp} XP · +{b.coins} coins
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              XP and coins are granted only on completed runs — finish a match to earn rewards.
            </p>
          )}
        </div>

        {unlockedAchievements?.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {unlockedAchievements.map((a) => (
              <Badge key={a.id} tone="success">
                <Sparkles size={11} /> Unlocked: {a.name}
              </Badge>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 mt-6">
          <Button variant="secondary" onClick={onExit}>
            <Home size={15} /> Return Home
          </Button>
          <Button variant="primary" onClick={onReplay}>
            <RotateCcw size={15} /> Play Again
          </Button>
        </div>
      </div>
    </Modal>
  );
}
