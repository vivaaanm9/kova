import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import { FUSION_CONFIG, initBoard, moveBoard, canMove, getMaxTile, cloneBoard } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

const TILE_STYLES = {
  0: { bg: 'var(--bg-subtle)', fg: 'transparent' },
  2: { bg: '#FFFFFF', fg: '#20201F' },
  4: { bg: '#F4EFE6', fg: '#20201F' },
  8: { bg: '#F3D0BC', fg: '#4B2817' },
  16: { bg: '#EBA98B', fg: '#FFFFFF' },
  32: { bg: '#DF8260', fg: '#FFFFFF' },
  64: { bg: '#C25E44', fg: '#FFFFFF' },
  128: { bg: '#BFA7FA', fg: '#FFFFFF' },
  256: { bg: '#9F84F7', fg: '#FFFFFF' },
  512: { bg: '#8B70F5', fg: '#FFFFFF' },
  1024: { bg: '#6D4DE0', fg: '#FFFFFF' },
  2048: { bg: '#20201F', fg: '#FFFFFF' },
  4096: { bg: '#0F766E', fg: '#FFFFFF' },
};

export default function Fusion2048({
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
  const cfg = FUSION_CONFIG[difficulty];
  const isEndless = mode === 'Endless';

  const [started, setStarted] = useState(false);
  const [board, setBoard] = useState(() => initBoard(cfg.size));
  const [historyStack, setHistoryStack] = useState([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [done, setDone] = useState(false);
  const touchStartRef = useRef(null);
  const lastPuSeqRef = useRef(null);

  const timer = useGameTimer({ running: started && !done, paused });

  const finish = useCallback(
    (won, finalScore, maxTile) => {
      setDone(true);
      onComplete({
        rawScore: finalScore,
        completed: true,
        won,
        accuracy: null,
        durationSec: timer.elapsedSec,
        meta: { maxTile, moves, boardSize: cfg.size },
      });
    },
    [onComplete, timer.elapsedSec, moves, cfg.size]
  );

  useEffect(() => {
    const maxTile = getMaxTile(board);
    onHudUpdate({
      score,
      timerDisplay: `${timer.displayElapsed}s`,
      timerLabel: 'Time',
      progressLabel: started
        ? `Goal ${cfg.targetTile} · Max ${maxTile} · Moves ${moves}`
        : `${cfg.size}×${cfg.size} Grid · Target ${cfg.targetTile}`,
    });
  }, [score, timer.displayElapsed, board, moves, started, cfg.targetTile, cfg.size, onHudUpdate]);

  const handleMove = useCallback(
    (dir) => {
      if (!started || paused || done) return;
      const res = moveBoard(board, dir);
      if (!res.moved) return;

      const prevSnapshot = { board: cloneBoard(board), score, moves, combo };
      setHistoryStack((h) => [...h.slice(-10), prevSnapshot]);

      const nextCombo = res.merges > 0 ? combo + res.merges : 0;
      const mult = res.merges > 0 ? 1 + Math.min(0.6, nextCombo * 0.08) : 1;
      const nextScore = score + Math.round(res.scoreGained * mult);
      setBoard(res.board);
      setScore(nextScore);
      setMoves((m) => m + 1);
      setCombo(nextCombo);
      playSfx(res.merges > 0 ? 'fusion-merge' : 'click');

      const maxTile = getMaxTile(res.board);
      if (!isEndless && maxTile >= cfg.targetTile) {
        finish(true, nextScore, maxTile);
      } else if (!canMove(res.board)) {
        finish(maxTile >= cfg.targetTile, nextScore, maxTile);
      }
    },
    [started, paused, done, board, score, moves, combo, isEndless, cfg.targetTile, playSfx, finish]
  );

  // Power-Up: Undo Move
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'f2-undo') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((h) => h.slice(0, -1));
    setBoard(prev.board);
    setScore(prev.score);
    setMoves(prev.moves);
    setCombo(prev.combo);
  }, [powerUpSignal, historyStack]);

  // Keyboard controls
  useEffect(() => {
    if (!started || paused || done) return;
    const onKey = (e) => {
      const map = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right',
      };
      if (map[e.key]) {
        e.preventDefault();
        handleMove(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, paused, done, handleMove]);

  const startGame = () => {
    playSfx('click');
    timer.reset();
    setBoard(initBoard(cfg.size));
    setHistoryStack([]);
    setScore(0);
    setMoves(0);
    setCombo(0);
    setDone(false);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Puzzle & Strategy</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">2048 Fusion</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {cfg.size}×{cfg.size} board · Reach tile <strong className="text-[var(--text)]">{cfg.targetTile}</strong> to claim victory, or keep merging in Endless mode.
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
          <Play size={16} fill="currentColor" /> Start Fusion
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
      <div className="flex items-center gap-3 text-xs font-semibold">
        <Badge tone="neutral">Max Tile: {getMaxTile(board)}</Badge>
        {combo > 1 && <Badge tone="accent">Combo ×{(1 + Math.min(0.6, combo * 0.08)).toFixed(2)}</Badge>}
        {moves >= 5 && (
          <button
            onClick={() => finish(getMaxTile(board) >= cfg.targetTile, score, getMaxTile(board))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
          >
            <Flag size={11} /> Finish Run
          </button>
        )}
      </div>

      <div
        onTouchStart={(e) => {
          touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) > 28) {
            handleMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
          }
          touchStartRef.current = null;
        }}
        className="w-full max-w-[390px] aspect-square p-3 rounded-3xl bg-[var(--border)]/75 grid gap-2.5 select-none touch-none shadow-[var(--shadow-sm)]"
        style={{ gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))` }}
      >
        {board.flat().map((val, idx) => {
          const style = TILE_STYLES[val] || { bg: '#20201F', fg: '#FFFFFF' };
          return (
            <motion.div
              key={`${idx}-${val}`}
              initial={val > 0 ? { scale: 0.88 } : false}
              animate={{ scale: 1 }}
              transition={{ duration: 0.12 }}
              className="rounded-2xl flex items-center justify-center font-display font-bold shadow-[var(--shadow-sm)] border border-black/5"
              style={{
                backgroundColor: style.bg,
                color: style.fg,
                fontSize: val >= 1024 ? '1.15rem' : val >= 128 ? '1.35rem' : '1.6rem',
              }}
            >
              {val > 0 ? val : ''}
            </motion.div>
          );
        })}
      </div>

      {/* Tactile touch / mouse directional pad */}
      <div className="flex flex-col items-center gap-1.5 mt-1">
        <Button variant="secondary" size="xs" onClick={() => handleMove('up')} aria-label="Move up">
          <ArrowUp size={15} />
        </Button>
        <div className="flex gap-1.5">
          <Button variant="secondary" size="xs" onClick={() => handleMove('left')} aria-label="Move left">
            <ArrowLeft size={15} />
          </Button>
          <Button variant="secondary" size="xs" onClick={() => handleMove('down')} aria-label="Move down">
            <ArrowDown size={15} />
          </Button>
          <Button variant="secondary" size="xs" onClick={() => handleMove('right')} aria-label="Move right">
            <ArrowRight size={15} />
          </Button>
        </div>
      </div>
    </div>
  );
}
