import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Heart, Eye, Check, X } from 'lucide-react';
import { MEMORY_CONFIG, generatePattern, calculateRoundScore } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

export default function MemoryMatrix({
  game,
  difficulty,
  onDifficultyChange,
  mode,
  onModeChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = MEMORY_CONFIG[difficulty];
  const isTimed = mode === 'Timed Challenge';

  const [phase, setPhase] = useState('setup'); // setup | memorize | recall | feedback | done
  const [round, setRound] = useState(1);
  const [gridSize, setGridSize] = useState(cfg.grid);
  const [pattern, setPattern] = useState([]);
  const [selected, setSelected] = useState([]);
  const [wrongCells, setWrongCells] = useState([]);
  const [lives, setLives] = useState(cfg.lives);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [correctPicks, setCorrectPicks] = useState(0);
  const [totalPicks, setTotalPicks] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const roundStartRef = useRef(0);
  const timerRef = useRef(null);
  const lastPuSeqRef = useRef(null);

  const finishGame = useCallback(
    (won, finalScore, finalCorrect, finalTotal, elapsed) => {
      setPhase('done');
      window.clearTimeout(timerRef.current);
      const accuracy = finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 0;
      onComplete({
        rawScore: finalScore,
        completed: true,
        won,
        accuracy,
        durationSec: elapsed,
        meta: { roundsCleared: won ? cfg.totalRounds : Math.max(0, round - 1), gridSize },
      });
    },
    [onComplete, cfg.totalRounds, round, gridSize]
  );

  const timer = useGameTimer({
    running: phase !== 'setup' && phase !== 'done',
    paused,
    countdownFrom: isTimed ? cfg.timeLimitSec : null,
    onExpire: () => finishGame(false, score, correctPicks, totalPicks, timer.elapsedSec),
  });

  useEffect(() => {
    onHudUpdate({
      score,
      timerDisplay: isTimed ? `${timer.displayRemaining}s` : `${timer.displayElapsed}s`,
      timerLabel: isTimed ? 'Left' : 'Time',
      progressLabel: phase === 'setup' ? `${difficulty} · ${mode}` : `Round ${round}/${cfg.totalRounds} · Streak ${streak}`,
    });
  }, [score, timer.displayElapsed, timer.displayRemaining, isTimed, phase, round, cfg.totalRounds, streak, difficulty, mode, onHudUpdate]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const beginRound = useCallback(
    (roundNum, size) => {
      const len = Math.min(size * size - 2, cfg.startLen + Math.floor((roundNum - 1) * 0.85));
      const pat = generatePattern(size, len);
      setPattern(pat);
      setSelected([]);
      setWrongCells([]);
      setPhase('memorize');
      setStatusMsg('Memorize the glowing pattern…');
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setPhase('recall');
        setStatusMsg(`Select all ${pat.length} cells`);
        roundStartRef.current = Date.now();
      }, cfg.showMs + roundNum * 90);
    },
    [cfg.startLen, cfg.showMs]
  );

  // If paused while in memorize phase, shift safely to memorize resume
  useEffect(() => {
    if (paused && timerRef.current) {
      window.clearTimeout(timerRef.current);
    } else if (!paused && phase === 'memorize' && pattern.length > 0) {
      timerRef.current = window.setTimeout(() => {
        setPhase('recall');
        setStatusMsg(`Select all ${pattern.length} cells`);
        roundStartRef.current = Date.now();
      }, 950);
    }
  }, [paused, phase, pattern.length]);

  // Power-Up: Pattern Flash hint
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'mm-hint') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    if (phase !== 'recall') return;
    setPhase('memorize');
    setStatusMsg('Pattern Flash active!');
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPhase('recall');
      setStatusMsg(`Select the remaining ${pattern.length - selected.length} cells`);
    }, 1050);
  }, [powerUpSignal, phase, pattern.length, selected.length]);

  const startGame = () => {
    playSfx('click');
    timer.reset();
    setGridSize(cfg.grid);
    setRound(1);
    setLives(cfg.lives);
    setStreak(0);
    setScore(0);
    setCorrectPicks(0);
    setTotalPicks(0);
    beginRound(1, cfg.grid);
  };

  const handleCellClick = useCallback(
    (idx) => {
      if (paused || phase !== 'recall') return;
      if (selected.includes(idx) || wrongCells.includes(idx)) return;

      const isHit = pattern.includes(idx);
      const nextTotal = totalPicks + 1;
      setTotalPicks(nextTotal);

      if (isHit) {
        playSfx('memory-flip');
        const nextSel = [...selected, idx];
        const nextCorrect = correctPicks + 1;
        setSelected(nextSel);
        setCorrectPicks(nextCorrect);

        if (nextSel.length === pattern.length) {
          const reactionSec = (Date.now() - roundStartRef.current) / 1000;
          const speedBonus = Math.max(0, Math.round((8 - reactionSec) * 8));
          const nextStreak = streak + 1;
          const gained = calculateRoundScore({ patternLen: pattern.length, streak: nextStreak, difficulty, speedBonus });
          const nextScore = score + gained;
          setScore(nextScore);
          setStreak(nextStreak);
          setPhase('feedback');
          setStatusMsg(`Spotless! +${gained} pts`);

          if (round >= cfg.totalRounds) {
            timerRef.current = window.setTimeout(() => {
              finishGame(true, nextScore, nextCorrect, nextTotal, timer.elapsedSec);
            }, 650);
          } else {
            const nextRound = round + 1;
            const nextSize = nextRound >= 5 && difficulty !== 'Easy' ? Math.min(5, cfg.grid + 1) : cfg.grid;
            timerRef.current = window.setTimeout(() => {
              setRound(nextRound);
              setGridSize(nextSize);
              beginRound(nextRound, nextSize);
            }, 780);
          }
        }
      } else {
        playSfx('error');
        const nextWrong = [...wrongCells, idx];
        const nextLives = lives - 1;
        setWrongCells(nextWrong);
        setLives(nextLives);
        setStreak(0);
        if (nextLives <= 0) {
          setPhase('feedback');
          setStatusMsg('Out of lives — reviewing pattern…');
          timerRef.current = window.setTimeout(() => {
            finishGame(false, score, correctPicks, nextTotal, timer.elapsedSec);
          }, 900);
        } else {
          setStatusMsg(`Miss! ${nextLives} ${nextLives === 1 ? 'life' : 'lives'} left.`);
        }
      }
    },
    [paused, phase, selected, wrongCells, pattern, totalPicks, correctPicks, streak, difficulty, score, round, cfg.totalRounds, cfg.grid, lives, beginRound, finishGame, playSfx, timer.elapsedSec]
  );

  // Keyboard 1–9 support for 3×3 grids
  useEffect(() => {
    if (phase !== 'recall' || paused || gridSize !== 3) return;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) handleCellClick(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, paused, gridSize, handleCellClick]);

  if (phase === 'setup') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Brain and IQ</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Memory Matrix</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {cfg.totalRounds} rounds starting at {cfg.grid}×{cfg.grid} grid with {cfg.startLen} illuminated tiles and {cfg.lives} lives.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">Difficulty</p>
          <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        </div>

        <div className="flex gap-2">
          {game.modes.map((m) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                mode === m
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]'
                  : 'bg-[var(--surface-muted)] text-[var(--text-secondary)] border-[var(--border)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Start Matrix
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 py-3">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Badge tone={phase === 'memorize' ? 'accent' : phase === 'recall' ? 'info' : 'success'}>
          {phase === 'memorize' ? <><Eye size={12} /> Memorize</> : phase === 'recall' ? 'Your Turn' : 'Result'}
        </Badge>
        <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-xs font-semibold">
          {Array.from({ length: cfg.lives }).map((_, i) => (
            <Heart
              key={i}
              size={14}
              className={i < lives ? 'text-[var(--danger)] fill-[var(--danger)]' : 'text-[var(--border-strong)]'}
            />
          ))}
        </div>
        <span className="text-sm font-medium text-[var(--text-secondary)]">{statusMsg}</span>
      </div>

      <div
        className="grid gap-2.5 sm:gap-3 p-4 rounded-3xl bg-[var(--surface-muted)] border border-[var(--border)] shadow-[var(--shadow-sm)] w-full max-w-[380px] aspect-square"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
          const isLit = (phase === 'memorize' || phase === 'feedback') && pattern.includes(idx);
          const isPicked = selected.includes(idx);
          const isWrong = wrongCells.includes(idx);
          const bg = isWrong
            ? 'var(--danger)'
            : isPicked
            ? 'var(--success)'
            : isLit
            ? 'var(--accent)'
            : 'var(--surface)';

          return (
            <motion.button
              key={idx}
              type="button"
              whileTap={phase === 'recall' ? { scale: 0.92 } : undefined}
              disabled={phase !== 'recall' || paused}
              onClick={() => handleCellClick(idx)}
              aria-label={`Tile ${idx + 1}`}
              className="rounded-2xl border transition-all duration-150 flex items-center justify-center cursor-pointer disabled:cursor-default shadow-[var(--shadow-sm)]"
              style={{
                backgroundColor: bg,
                borderColor: isLit || isPicked || isWrong ? 'transparent' : 'var(--border)',
                color: '#FFFFFF',
              }}
            >
              {isPicked && <Check size={18} strokeWidth={3} />}
              {isWrong && <X size={18} strokeWidth={3} />}
            </motion.button>
          );
        })}
      </div>

      <p className="text-xs text-[var(--text-muted)]">
        Found {selected.length} / {pattern.length} tiles · Accuracy {totalPicks > 0 ? Math.round((correctPicks / totalPicks) * 100) : 100}%
      </p>
    </div>
  );
}
