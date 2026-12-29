import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Lightbulb, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { PATTERN_CONFIG, buildPatternSession } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

export default function PatternBreaker({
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
  const cfg = PATTERN_CONFIG[difficulty];
  const isTimed = mode === 'Timed Challenge';
  const [started, setStarted] = useState(false);
  const [puzzles, setPuzzles] = useState([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showClue, setShowClue] = useState(false);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const lastPuSeqRef = useRef(null);

  const p = puzzles[index];
  const timer = useGameTimer({
    running: started && index < puzzles.length,
    paused,
    countdownFrom: isTimed ? cfg.count * 25 : null,
    onExpire: () => {
      const acc = puzzles.length ? Math.round((correct / puzzles.length) * 100) : 0;
      onComplete({ rawScore: score, completed: true, won: acc >= 60, accuracy: acc, durationSec: timer.elapsedSec });
    },
  });

  useEffect(() => {
    onHudUpdate({
      score,
      timerDisplay: isTimed && started ? `${timer.displayRemaining}s` : `${timer.displayElapsed}s`,
      timerLabel: isTimed ? 'Left' : 'Time',
      progressLabel: started ? `Puzzle ${Math.min(index + 1, puzzles.length)}/${puzzles.length}` : `${cfg.count} Logic Puzzles`,
    });
  }, [score, isTimed, started, timer.displayRemaining, timer.displayElapsed, index, puzzles.length, cfg.count, onHudUpdate]);

  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'pb-clue') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    setShowClue(true);
  }, [powerUpSignal]);

  const handleSelect = useCallback(
    (idx) => {
      if (!started || paused || selected !== null || !p) return;
      setSelected(idx);
      if (idx === p.answer) {
        setCorrect((c) => c + 1);
        setScore((s) => s + Math.round(140 * cfg.mult));
        playSfx('pattern-lock');
      } else {
        playSfx('error');
      }
    },
    [started, paused, selected, p, cfg.mult, playSfx]
  );

  useEffect(() => {
    if (!started || paused || selected !== null) return;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) handleSelect(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, paused, selected, handleSelect]);

  const handleNext = () => {
    if (index + 1 >= puzzles.length) {
      const acc = Math.round((correct / puzzles.length) * 100);
      onComplete({
        rawScore: score,
        completed: true,
        won: acc >= 60,
        accuracy: acc,
        durationSec: timer.elapsedSec,
        meta: { solved: correct, total: puzzles.length },
      });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setShowClue(false);
      playSfx('click');
    }
  };

  const startGame = () => {
    playSfx('click');
    timer.reset();
    setPuzzles(buildPatternSession(difficulty));
    setIndex(0);
    setSelected(null);
    setShowClue(false);
    setScore(0);
    setCorrect(0);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="dark">Kova Original · Logic</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Pattern Breaker</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {cfg.count} original sequences covering numbers, polygons, colors, and rule-breakers — with concise rule explanations.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <div className="flex gap-2">
          {game.modes.map((m) => (
            <button
              key={m}
              onClick={() => onModeChange(m)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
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
          <Play size={16} fill="currentColor" /> Start Deduction
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full gap-5 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge tone="accent">{p.mode}</Badge>
          <Badge tone="neutral">{p.kind}</Badge>
        </div>
        <span className="text-xs font-medium text-[var(--text-muted)]">Puzzle {index + 1} / {puzzles.length}</span>
      </div>

      <h3 className="text-xl sm:text-2xl font-bold text-[var(--text)]">{p.prompt}</h3>

      {/* Visual Sequence Strip */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 p-5 rounded-3xl bg-[var(--surface-muted)] border border-[var(--border)]">
        {p.sequence.map((item, i) => {
          const isColorObj = typeof item === 'object' && item.color;
          if (isColorObj) {
            return (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <div
                  className="w-14 h-14 rounded-2xl border-2 border-[var(--border-strong)] shadow-[var(--shadow-sm)] flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: item.color }}
                >
                  {item.label === '?' ? '?' : ''}
                </div>
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">{item.label}</span>
              </div>
            );
          }
          const isMystery = item === '?';
          return (
            <div
              key={i}
              className={`min-w-[58px] h-14 px-3.5 rounded-2xl border-2 flex items-center justify-center font-display font-bold text-base sm:text-lg ${
                isMystery
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] border-dashed text-[var(--accent)]'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] shadow-[var(--shadow-sm)]'
              }`}
            >
              {item}
            </div>
          );
        })}
      </div>

      {showClue && (
        <div className="p-3 rounded-xl bg-[var(--warning-soft)] border border-[var(--border)] text-xs text-[var(--text)] flex items-center gap-2">
          <Lightbulb size={15} className="text-[var(--warning)] shrink-0" />
          <span><strong>Rule Clue:</strong> {p.clue}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {p.options.map((opt, idx) => {
          const showRes = selected !== null;
          const isCorrect = idx === p.answer;
          const isChosen = selected === idx;
          let cls = 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)]';
          if (showRes && isCorrect) cls = 'bg-[var(--success-soft)] border-[var(--success)] text-[var(--success)]';
          else if (showRes && isChosen && !isCorrect) cls = 'bg-[var(--danger-soft)] border-[var(--danger)] text-[var(--danger)]';

          return (
            <button
              key={idx}
              type="button"
              disabled={showRes || paused}
              onClick={() => handleSelect(idx)}
              className={`p-4 rounded-2xl border-2 text-left text-sm font-semibold flex items-center justify-between cursor-pointer disabled:cursor-default transition-all ${cls}`}
            >
              <span className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-[var(--bg-subtle)] text-xs font-bold flex items-center justify-center text-[var(--text)]">
                  {idx + 1}
                </span>
                <span>{opt}</span>
              </span>
              {showRes && isCorrect && <CheckCircle2 size={17} />}
              {showRes && isChosen && !isCorrect && <XCircle size={17} />}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className="p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs sm:text-sm">
            <p className="font-semibold text-[var(--text)]">{selected === p.answer ? 'Rule decoded!' : 'Rule missed.'}</p>
            <p className="text-[var(--text-secondary)] mt-0.5">{p.explanation}</p>
          </div>
          <Button variant="primary" size="sm" onClick={handleNext} className="shrink-0">
            {index + 1 >= puzzles.length ? 'Finish Session' : 'Next Puzzle'} <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </div>
  );
}
