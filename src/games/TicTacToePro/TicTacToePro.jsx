import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, ArrowRight, Lightbulb } from 'lucide-react';
import { checkWinner, chooseAiMove, getBestMove } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';
import { DIFFICULTY_MULTIPLIERS } from '../../constants/progression';

const SERIES_ROUNDS = 3;

export default function TicTacToePro({
  game,
  difficulty,
  onDifficultyChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const [started, setStarted] = useState(false);
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState('X'); // human=X, AI=O
  const [round, setRound] = useState(1);
  const [roundResult, setRoundResult] = useState(null); // { winner, line }
  const [tally, setTally] = useState({ wins: 0, losses: 0, draws: 0 });
  const [hintCell, setHintCell] = useState(null);
  const aiTimerRef = useRef(null);
  const lastPuSeqRef = useRef(null);

  const timer = useGameTimer({ running: started && !(round === SERIES_ROUNDS && roundResult), paused });

  const mult = DIFFICULTY_MULTIPLIERS[difficulty] || 1;
  const score = Math.round((tally.wins * 180 + tally.draws * 95) * mult);

  useEffect(() => {
    onHudUpdate({
      score,
      timerDisplay: `${timer.displayElapsed}s`,
      timerLabel: 'Time',
      progressLabel: started
        ? `Match ${round}/${SERIES_ROUNDS} · W${tally.wins} D${tally.draws} L${tally.losses}`
        : `${SERIES_ROUNDS}-Round Series vs ${difficulty} AI`,
    });
  }, [score, timer.displayElapsed, started, round, tally, difficulty, onHudUpdate]);

  useEffect(() => () => window.clearTimeout(aiTimerRef.current), []);

  // Power-Up: Optimal Hint via Minimax
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'ttt-hint') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    if (!started || roundResult || turn !== 'X') return;
    const best = getBestMove(board, 'X', 'O');
    if (best !== -1) setHintCell(best);
  }, [powerUpSignal, started, roundResult, turn, board]);

  const applyOutcome = useCallback(
    (res) => {
      setRoundResult(res);
      setHintCell(null);
      setTally((prev) => ({
        wins: prev.wins + (res.winner === 'X' ? 1 : 0),
        losses: prev.losses + (res.winner === 'O' ? 1 : 0),
        draws: prev.draws + (res.winner === 'draw' ? 1 : 0),
      }));
      playSfx(res.winner === 'X' ? 'trivia-correct' : res.winner === 'O' ? 'error' : 'click');
    },
    [playSfx]
  );

  // Trigger AI move
  useEffect(() => {
    if (!started || paused || roundResult || turn !== 'O') return;
    aiTimerRef.current = window.setTimeout(() => {
      const move = chooseAiMove(board, difficulty, 'O', 'X');
      if (move === -1) return;
      const next = [...board];
      next[move] = 'O';
      setBoard(next);
      playSfx('ttt-place');
      const res = checkWinner(next);
      if (res) applyOutcome(res);
      else setTurn('X');
    }, 380);
    return () => window.clearTimeout(aiTimerRef.current);
  }, [started, paused, roundResult, turn, board, difficulty, playSfx, applyOutcome]);

  const handleCellClick = useCallback(
    (idx) => {
      if (!started || paused || roundResult || turn !== 'X' || board[idx]) return;
      const next = [...board];
      next[idx] = 'X';
      setBoard(next);
      setHintCell(null);
      playSfx('ttt-place');
      const res = checkWinner(next);
      if (res) applyOutcome(res);
      else setTurn('O');
    },
    [started, paused, roundResult, turn, board, playSfx, applyOutcome]
  );

  // Keyboard 1–9
  useEffect(() => {
    if (!started || paused || roundResult || turn !== 'X') return;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 9) handleCellClick(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, paused, roundResult, turn, handleCellClick]);

  const nextRoundOrFinish = () => {
    if (round >= SERIES_ROUNDS) {
      const heldOrWon = tally.wins >= tally.losses;
      const accuracy = Math.round(((tally.wins + tally.draws * 0.5) / SERIES_ROUNDS) * 100);
      onComplete({
        rawScore: score,
        completed: true,
        won: difficulty === 'Expert' ? heldOrWon : tally.wins > tally.losses,
        accuracy,
        durationSec: timer.elapsedSec,
        meta: { ...tally, seriesLost: tally.losses > tally.wins },
      });
    } else {
      const nextRound = round + 1;
      setRound(nextRound);
      setBoard(Array(9).fill(null));
      setRoundResult(null);
      setHintCell(null);
      // Alternate who opens each round for fairness
      setTurn(nextRound % 2 === 0 ? 'O' : 'X');
      playSfx('click');
    }
  };

  const startGame = () => {
    playSfx('click');
    timer.reset();
    setBoard(Array(9).fill(null));
    setTurn('X');
    setRound(1);
    setRoundResult(null);
    setTally({ wins: 0, losses: 0, draws: 0 });
    setHintCell(null);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Classic Strategy</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Tic-Tac-Toe Pro</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Play a 3-round series against an adaptive AI. Expert tier runs optimal Minimax search — zero strategic blunders.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Start Series
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 py-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Badge tone="success">Wins: {tally.wins}</Badge>
        <Badge tone="neutral">Draws: {tally.draws}</Badge>
        <Badge tone="danger">Losses: {tally.losses}</Badge>
        <Badge tone={turn === 'X' ? 'accent' : 'info'}>
          {roundResult
            ? roundResult.winner === 'X'
              ? 'You win this round!'
              : roundResult.winner === 'O'
              ? 'AI wins this round'
              : 'Draw — cleanly played'
            : turn === 'X'
            ? 'Your Turn (X)'
            : 'AI Thinking (O)…'}
        </Badge>
      </div>

      <div className="w-full max-w-[330px] aspect-square grid grid-cols-3 gap-3 p-3.5 rounded-3xl bg-[var(--surface-muted)] border border-[var(--border)] shadow-[var(--shadow-sm)]">
        {board.map((val, idx) => {
          const isWinCell = roundResult?.line?.includes(idx);
          const isHint = hintCell === idx && !val;
          return (
            <button
              key={idx}
              type="button"
              disabled={Boolean(val) || Boolean(roundResult) || turn !== 'X' || paused}
              onClick={() => handleCellClick(idx)}
              aria-label={`Square ${idx + 1}`}
              className={`rounded-2xl border-2 flex items-center justify-center cursor-pointer disabled:cursor-default transition-all ${
                isWinCell
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)]'
                  : isHint
                  ? 'bg-[var(--warning-soft)] border-[var(--warning)]'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent)]/60'
              }`}
            >
              {val === 'X' && (
                <motion.svg initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} width="42" height="42" viewBox="0 0 42 42">
                  <path d="M10 10L32 32M32 10L10 32" stroke="var(--accent)" strokeWidth="5.5" strokeLinecap="round" />
                </motion.svg>
              )}
              {val === 'O' && (
                <motion.svg initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} width="42" height="42" viewBox="0 0 42 42">
                  <circle cx="21" cy="21" r="11.5" fill="none" stroke="var(--text)" strokeWidth="5" />
                </motion.svg>
              )}
              {isHint && <Lightbulb size={20} className="text-[var(--warning)]" />}
            </button>
          );
        })}
      </div>

      {roundResult && (
        <Button variant="primary" onClick={nextRoundOrFinish}>
          {round >= SERIES_ROUNDS ? 'Finish Series' : `Start Round ${round + 1}`} <ArrowRight size={15} />
        </Button>
      )}
    </div>
  );
}
