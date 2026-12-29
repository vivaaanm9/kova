import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Delete, CornerDownLeft, Lightbulb } from 'lucide-react';
import { WORD_CONFIG, pickWord, evaluateGuess } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

const KEY_ROWS = [
  'QWERTYUIOP'.split(''),
  'ASDFGHJKL'.split(''),
  'ZXCVBNM'.split(''),
];

export default function WordDetective({
  game,
  difficulty,
  onDifficultyChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = WORD_CONFIG[difficulty];

  const [started, setStarted] = useState(false);
  const [entry, setEntry] = useState(() => pickWord(difficulty));
  const [guesses, setGuesses] = useState([]); // [{ word, states }]
  const [current, setCurrent] = useState('');
  const [revealedHints, setRevealedHints] = useState({}); // { index: letter }
  const [letterStates, setLetterStates] = useState({});
  const [message, setMessage] = useState('');
  const [solvedState, setSolvedState] = useState(null); // null | 'won' | 'lost'
  const lastPuSeqRef = useRef(null);

  const target = entry.word;
  const wordLen = target.length;

  const timer = useGameTimer({ running: started && !solvedState, paused });

  const computeScore = useCallback(
    (attemptCount, won) => {
      if (!won) return Math.round(60 * cfg.mult);
      const base = 320 + (cfg.maxAttempts - attemptCount) * 85;
      const speedBonus = Math.max(0, Math.round((90 - timer.elapsedSec) * 1.5));
      return Math.round((base + speedBonus) * cfg.mult);
    },
    [cfg.maxAttempts, cfg.mult, timer.elapsedSec]
  );

  useEffect(() => {
    const liveScore = solvedState ? computeScore(guesses.length, solvedState === 'won') : guesses.length * 15;
    onHudUpdate({
      score: liveScore,
      timerDisplay: `${timer.displayElapsed}s`,
      timerLabel: 'Time',
      progressLabel: started ? `${entry.theme} · ${guesses.length}/${cfg.maxAttempts} guesses` : `${difficulty} Vocabulary`,
    });
  }, [started, solvedState, guesses.length, cfg.maxAttempts, entry.theme, difficulty, timer.displayElapsed, computeScore, onHudUpdate]);

  const startGame = () => {
    playSfx('click');
    timer.reset();
    const picked = pickWord(difficulty);
    setEntry(picked);
    setGuesses([]);
    setCurrent('');
    setRevealedHints({});
    setLetterStates({});
    setMessage('');
    setSolvedState(null);
    setStarted(true);
  };

  const finishWithDelay = useCallback(
    (won, attemptCount) => {
      setSolvedState(won ? 'won' : 'lost');
      const finalScore = computeScore(attemptCount, won);
      const accuracy = won ? Math.round(((cfg.maxAttempts - attemptCount + 1) / cfg.maxAttempts) * 100) : 0;
      window.setTimeout(() => {
        onComplete({
          rawScore: finalScore,
          completed: true,
          won,
          accuracy,
          durationSec: timer.elapsedSec,
          meta: { word: target, attempts: attemptCount, theme: entry.theme },
        });
      }, 1500);
    },
    [computeScore, cfg.maxAttempts, onComplete, timer.elapsedSec, target, entry.theme]
  );

  const submitGuess = useCallback(() => {
    if (!started || paused || solvedState) return;
    if (current.length !== wordLen) {
      setMessage(`Enter exactly ${wordLen} letters.`);
      playSfx('error');
      return;
    }
    const states = evaluateGuess(current, target);
    const nextGuesses = [...guesses, { word: current, states }];
    setGuesses(nextGuesses);

    setLetterStates((prev) => {
      const next = { ...prev };
      current.split('').forEach((ch, idx) => {
        const st = states[idx];
        if (st === 'correct' || (st === 'present' && next[ch] !== 'correct') || (!next[ch])) {
          next[ch] = st;
        }
      });
      return next;
    });

    setCurrent('');
    setMessage('');
    playSfx('word-reveal');

    if (current === target) {
      setMessage(`Case solved! ${entry.explanation}`);
      finishWithDelay(true, nextGuesses.length);
    } else if (nextGuesses.length >= cfg.maxAttempts) {
      setMessage(`The word was ${target}. ${entry.explanation}`);
      finishWithDelay(false, nextGuesses.length);
    }
  }, [started, paused, solvedState, current, wordLen, target, guesses, cfg.maxAttempts, entry.explanation, finishWithDelay, playSfx]);

  const handleKeyPress = useCallback(
    (key) => {
      if (!started || paused || solvedState) return;
      if (key === 'ENTER') {
        submitGuess();
      } else if (key === 'BACKSPACE') {
        setCurrent((c) => c.slice(0, -1));
      } else if (/^[A-Z]$/.test(key) && current.length < wordLen) {
        setCurrent((c) => c + key);
      }
    },
    [started, paused, solvedState, submitGuess, current.length, wordLen]
  );

  // Power-Up: Reveal Letter
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'wd-reveal') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    if (!started || solvedState) return;

    const alreadySolved = new Set(Object.keys(revealedHints).map(Number));
    guesses.forEach((g) => g.states.forEach((st, idx) => { if (st === 'correct') alreadySolved.add(idx); }));

    const openIndices = [];
    for (let i = 0; i < wordLen; i++) if (!alreadySolved.has(i)) openIndices.push(i);
    if (openIndices.length === 0) return;

    const pickIdx = openIndices[Math.floor(Math.random() * openIndices.length)];
    setRevealedHints((prev) => ({ ...prev, [pickIdx]: target[pickIdx] }));
    setMessage(`Clue revealed: Position ${pickIdx + 1} is "${target[pickIdx]}".`);
  }, [powerUpSignal, started, solvedState, revealedHints, guesses, wordLen, target]);

  // Physical keyboard
  useEffect(() => {
    if (!started || paused || solvedState) return;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        handleKeyPress('ENTER');
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKeyPress('BACKSPACE');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKeyPress(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, paused, solvedState, handleKeyPress]);

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Word & Language</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Word Detective</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Deduce curated themed words from crisp clues and color-coded letter feedback across {cfg.maxAttempts} attempts.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Open Case File
        </Button>
      </div>
    );
  }

  const tileColor = (st) => {
    if (st === 'correct') return { bg: '#15803D', fg: '#FFFFFF', border: '#15803D' };
    if (st === 'present') return { bg: '#D97706', fg: '#FFFFFF', border: '#D97706' };
    if (st === 'absent') return { bg: '#64748B', fg: '#FFFFFF', border: '#64748B' };
    return { bg: 'var(--surface)', fg: 'var(--text)', border: 'var(--border-strong)' };
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
      {/* Clue banner */}
      <div className="w-full max-w-xl p-4 rounded-2xl bg-[var(--accent-soft)]/65 border border-[var(--border)] text-center space-y-1">
        <div className="flex items-center justify-center gap-2">
          <Badge tone="accent">{entry.theme}</Badge>
          <Badge tone="neutral">{wordLen} letters</Badge>
        </div>
        <p className="text-sm font-medium text-[var(--text)] flex items-center justify-center gap-1.5">
          <Lightbulb size={14} className="text-[var(--accent)] shrink-0" />
          {entry.clue}
        </p>
      </div>

      {/* Revealed letter hints strip */}
      {Object.keys(revealedHints).length > 0 && (
        <div className="flex flex-wrap gap-1.5 text-xs">
          {Object.entries(revealedHints).map(([idx, ch]) => (
            <Badge key={idx} tone="success">Pos {Number(idx) + 1}: {ch}</Badge>
          ))}
        </div>
      )}

      {/* Board */}
      <div className="flex flex-col gap-1.5 overflow-x-auto max-w-full px-1">
        {Array.from({ length: cfg.maxAttempts }).map((_, rIdx) => {
          const past = guesses[rIdx];
          const isCurrent = rIdx === guesses.length && !solvedState;
          return (
            <div key={rIdx} className="flex gap-1.5 justify-center">
              {Array.from({ length: wordLen }).map((_, cIdx) => {
                const char = past ? past.word[cIdx] : isCurrent ? current[cIdx] || '' : '';
                const st = past ? past.states[cIdx] : null;
                const col = tileColor(st);
                const cellSize = wordLen >= 9 ? 'w-8 h-9 text-sm sm:w-10 sm:h-11 sm:text-base' : 'w-10 h-11 text-base sm:w-12 sm:h-12 sm:text-lg';
                return (
                  <motion.div
                    key={cIdx}
                    initial={past ? { rotateX: 90 } : false}
                    animate={{ rotateX: 0 }}
                    transition={{ delay: past ? cIdx * 0.05 : 0 }}
                    className={`${cellSize} rounded-xl border-2 flex items-center justify-center font-display font-bold`}
                    style={{
                      backgroundColor: col.bg,
                      color: col.fg,
                      borderColor: isCurrent && char ? 'var(--accent)' : col.border,
                    }}
                  >
                    {char}
                  </motion.div>
                );
              })}
            </div>
          );
        })}
      </div>

      {message && (
        <p className={`text-xs sm:text-sm font-medium text-center max-w-lg px-3 py-2 rounded-xl ${
          solvedState === 'won' ? 'bg-[var(--success-soft)] text-[var(--success)]' : solvedState === 'lost' ? 'bg-[var(--danger-soft)] text-[var(--danger)]' : 'bg-[var(--bg-subtle)] text-[var(--text)]'
        }`}>
          {message}
        </p>
      )}

      {/* Accessible Legend */}
      <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#15803D]" /> Exact</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#D97706]" /> Wrong spot</span>
        <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-[#64748B]" /> Not in word</span>
      </div>

      {/* On-screen Keyboard */}
      <div className="w-full max-w-xl flex flex-col gap-1.5 pt-1">
        {KEY_ROWS.map((row, rIdx) => (
          <div key={rIdx} className="flex justify-center gap-1">
            {rIdx === 2 && (
              <button
                type="button"
                onClick={() => handleKeyPress('ENTER')}
                className="px-2.5 sm:px-3.5 h-10 rounded-xl bg-[var(--text)] text-[var(--surface)] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                aria-label="Submit guess"
              >
                <CornerDownLeft size={14} /> <span className="hidden sm:inline">Enter</span>
              </button>
            )}
            {row.map((ch) => {
              const st = letterStates[ch];
              const style = st ? tileColor(st) : { bg: 'var(--surface-muted)', fg: 'var(--text)', border: 'var(--border)' };
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleKeyPress(ch)}
                  className="w-7 sm:w-9 h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors"
                  style={{ backgroundColor: style.bg, color: style.fg, borderColor: style.border }}
                >
                  {ch}
                </button>
              );
            })}
            {rIdx === 2 && (
              <button
                type="button"
                onClick={() => handleKeyPress('BACKSPACE')}
                className="px-2.5 sm:px-3.5 h-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text)] text-xs font-semibold flex items-center cursor-pointer"
                aria-label="Backspace"
              >
                <Delete size={15} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
