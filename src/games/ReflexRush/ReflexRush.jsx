import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Zap, Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { REFLEX_CONFIG, randomDelay, scoreReactionMs } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

export default function ReflexRush({
  game,
  difficulty,
  onDifficultyChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = REFLEX_CONFIG[difficulty];

  const [phase, setPhase] = useState('setup'); // setup | waiting | go | decoy | result | done
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const [reactions, setReactions] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [lastMsg, setLastMsg] = useState('');
  const goStartRef = useRef(0);
  const timeoutRef = useRef(null);
  const lastPuSeqRef = useRef(null);

  const timer = useGameTimer({ running: phase !== 'setup' && phase !== 'done', paused });

  useEffect(() => {
    const avg = reactions.length ? Math.round(reactions.reduce((a, b) => a + b, 0) / reactions.length) : 0;
    onHudUpdate({
      score,
      timerDisplay: `${timer.displayElapsed}s`,
      timerLabel: 'Time',
      progressLabel:
        phase === 'setup'
          ? `${cfg.rounds} Rounds · Decoys ${Math.round(cfg.decoyChance * 100)}%`
          : `Round ${round}/${cfg.rounds}${avg > 0 ? ` · Avg ${avg}ms` : ''}`,
    });
  }, [score, timer.displayElapsed, phase, round, cfg.rounds, cfg.decoyChance, reactions, onHudUpdate]);

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const scheduleSignal = useCallback(
    (allowDecoy = true) => {
      window.clearTimeout(timeoutRef.current);
      setPhase('waiting');
      setLastMsg('Wait for emerald GO…');
      const delay = randomDelay(cfg);
      const isDecoy = allowDecoy && Math.random() < cfg.decoyChance;

      timeoutRef.current = window.setTimeout(() => {
        if (isDecoy) {
          setPhase('decoy');
          setLastMsg('DECOY — DO NOT CLICK!');
          playSfx('error');
          timeoutRef.current = window.setTimeout(() => {
            setLastMsg('Clean restraint! Preparing true signal…');
            scheduleSignal(false);
          }, 1150);
        } else {
          setPhase('go');
          setLastMsg('GO! STRIKE NOW!');
          goStartRef.current = performance.now();
          playSfx('reflex-go');
        }
      }, delay);
    },
    [cfg, playSfx]
  );

  // Freeze cleanly on pause
  useEffect(() => {
    if (paused) {
      window.clearTimeout(timeoutRef.current);
    } else if (phase === 'waiting') {
      scheduleSignal(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  // Power-Up: Decoy Shield
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'rr-shield') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    setShieldActive(true);
    setLastMsg('Decoy Shield armed for one mistake.');
  }, [powerUpSignal]);

  const finishRun = useCallback(
    (finalScore, finalReactions, finalMistakes) => {
      setPhase('done');
      window.clearTimeout(timeoutRef.current);
      const avg = finalReactions.length
        ? Math.round(finalReactions.reduce((a, b) => a + b, 0) / finalReactions.length)
        : 0;
      const totalAttempts = finalReactions.length + finalMistakes;
      const accuracy = totalAttempts > 0 ? Math.round((finalReactions.length / totalAttempts) * 100) : 0;
      onComplete({
        rawScore: finalScore,
        completed: true,
        won: finalMistakes <= 2 && finalReactions.length === cfg.rounds,
        accuracy,
        durationSec: timer.elapsedSec,
        meta: { avgReactionMs: avg, bestReactionMs: finalReactions.length ? Math.min(...finalReactions) : 0, mistakes: finalMistakes },
      });
    },
    [onComplete, cfg.rounds, timer.elapsedSec]
  );

  const handleStart = () => {
    playSfx('click');
    timer.reset();
    setRound(1);
    setScore(0);
    setReactions([]);
    setMistakes(0);
    setShieldActive(false);
    scheduleSignal(true);
  };

  const handleTrigger = useCallback(() => {
    if (paused || phase === 'setup' || phase === 'result' || phase === 'done') return;

    if (phase === 'waiting' || phase === 'decoy') {
      window.clearTimeout(timeoutRef.current);
      if (shieldActive) {
        setShieldActive(false);
        setLastMsg('Shield absorbed your false start! Resetting signal…');
        playSfx('coin');
        timeoutRef.current = window.setTimeout(() => scheduleSignal(false), 900);
        return;
      }
      playSfx('error');
      const nextMistakes = mistakes + 1;
      const penalty = Math.max(0, score - 25);
      setMistakes(nextMistakes);
      setScore(penalty);
      setPhase('result');
      setLastMsg(phase === 'decoy' ? 'Decoy trap! −25 pts' : 'Too early! Wait for green. −25 pts');
      timeoutRef.current = window.setTimeout(() => scheduleSignal(true), 1000);
      return;
    }

    if (phase === 'go') {
      const ms = Math.max(70, Math.round(performance.now() - goStartRef.current));
      const pts = scoreReactionMs(ms, difficulty);
      const nextReactions = [...reactions, ms];
      const nextScore = score + pts;
      setReactions(nextReactions);
      setScore(nextScore);
      setPhase('result');
      setLastMsg(`${ms} ms  ·  +${pts} pts`);
      playSfx('strike-hit');

      if (round >= cfg.rounds) {
        timeoutRef.current = window.setTimeout(() => finishRun(nextScore, nextReactions, mistakes), 850);
      } else {
        setRound((r) => r + 1);
        timeoutRef.current = window.setTimeout(() => scheduleSignal(true), 880);
      }
    }
  }, [paused, phase, shieldActive, mistakes, score, difficulty, reactions, round, cfg.rounds, scheduleSignal, finishRun, playSfx]);

  // Spacebar support
  useEffect(() => {
    if (phase === 'setup' || phase === 'done' || paused) return;
    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTrigger();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, paused, handleTrigger]);

  if (phase === 'setup') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="dark">Kova Original · Reflex</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Reflex Rush</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {cfg.rounds} true emerald pulses mixed with deceptive amber decoys. Early clicks do not count and deduct 25 points.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <Button variant="dark" size="lg" onClick={handleStart}>
          <Play size={16} fill="currentColor" /> Start Reflex Test
        </Button>
      </div>
    );
  }

  const arenaColor =
    phase === 'go'
      ? '#0E9F6E'
      : phase === 'decoy'
      ? '#D97706'
      : phase === 'result'
      ? 'var(--surface-muted)'
      : '#20201F';

  const textColor = phase === 'result' ? 'var(--text)' : '#FFFFFF';
  const avgMs = reactions.length ? Math.round(reactions.reduce((a, b) => a + b, 0) / reactions.length) : null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 py-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge tone="neutral">Round {Math.min(round, cfg.rounds)} / {cfg.rounds}</Badge>
        {avgMs != null && <Badge tone="success">Avg {avgMs} ms</Badge>}
        {mistakes > 0 && <Badge tone="danger">False Starts: {mistakes}</Badge>}
        {shieldActive && <Badge tone="accent"><Shield size={11} /> Shield Armed</Badge>}
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        onPointerDown={handleTrigger}
        className="w-full max-w-lg h-64 sm:h-72 rounded-[32px] border border-[var(--border)] flex flex-col items-center justify-center gap-3 cursor-pointer select-none shadow-[var(--shadow-md)] transition-colors duration-75"
        style={{ backgroundColor: arenaColor, color: textColor }}
      >
        {phase === 'go' && <Zap size={44} />}
        {phase === 'decoy' && <AlertTriangle size={44} />}
        {phase === 'result' && <CheckCircle2 size={38} className="text-[var(--accent)]" />}
        <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          {phase === 'waiting' ? 'HOLD…' : phase === 'go' ? 'GO!' : phase === 'decoy' ? 'HOLD! DECOY' : lastMsg}
        </span>
        <span className="text-xs opacity-75">
          {phase === 'waiting' || phase === 'go' || phase === 'decoy'
            ? 'Click or press Spacebar on emerald GO only'
            : 'Next pulse incoming…'}
        </span>
      </motion.button>

      {reactions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 max-w-lg">
          {reactions.map((ms, i) => (
            <span key={i} className="px-2.5 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold tabular-nums text-[var(--text)]">
              #{i + 1}: {ms}ms
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
