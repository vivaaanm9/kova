import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Play, Undo2, Redo2, Pencil, Eraser, RotateCcw, Eye } from 'lucide-react';
import { SUDOKU_CONFIG, generateSudoku, findConflicts, isBoardSolved } from './engine';
import { DifficultySelector } from '../../components/game-ui/GameUI';
import { Button, Badge } from '../../components/common/UIPrimitives';
import { useGameTimer } from '../../hooks/useGameTimer';

function cloneBoard(b) {
  return b.map((row) => [...row]);
}

export default function SudokuMini({
  game,
  difficulty,
  onDifficultyChange,
  paused,
  onHudUpdate,
  onComplete,
  powerUpSignal,
  playSfx,
}) {
  const cfg = SUDOKU_CONFIG[difficulty];
  const [started, setStarted] = useState(false);
  const [initial, setInitial] = useState(null);
  const [solution, setSolution] = useState(null);
  const [board, setBoard] = useState(null);
  const [notes, setNotes] = useState({}); // { "r-c": Set<number> }
  const [selected, setSelected] = useState(null); // [r, c]
  const [noteMode, setNoteMode] = useState(false);
  const [showErrors, setShowErrors] = useState(true);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const lastPuSeqRef = useRef(null);

  const timer = useGameTimer({ running: started && !solved, paused });

  const conflicts = useMemo(() => (board ? findConflicts(board) : new Set()), [board]);

  const filledCount = useMemo(() => {
    if (!board || !initial) return 0;
    let count = 0;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (initial[r][c] === 0 && board[r][c] !== 0) count++;
    return count;
  }, [board, initial]);

  const totalEmpty = useMemo(() => {
    if (!initial) return 0;
    let count = 0;
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (initial[r][c] === 0) count++;
    return count;
  }, [initial]);

  const liveScore = Math.max(0, Math.round((filledCount * 18 - mistakes * 12) * cfg.mult));

  useEffect(() => {
    onHudUpdate({
      score: liveScore,
      timerDisplay: `${timer.displayElapsed}s`,
      timerLabel: 'Time',
      progressLabel: started ? `${filledCount}/${totalEmpty} solved · Mistakes ${mistakes}` : `9×9 Validated Grid`,
    });
  }, [liveScore, timer.displayElapsed, started, filledCount, totalEmpty, mistakes, onHudUpdate]);

  const checkWin = useCallback(
    (nextBoard) => {
      if (isBoardSolved(nextBoard, solution)) {
        setSolved(true);
        const timeBonus = Math.max(0, Math.round((480 - timer.elapsedSec) * 0.8));
        const finalScore = Math.round((550 + timeBonus - mistakes * 25) * cfg.mult);
        const acc = Math.max(0, Math.min(100, Math.round((totalEmpty / Math.max(1, totalEmpty + mistakes)) * 100)));
        window.setTimeout(() => {
          onComplete({
            rawScore: Math.max(120, finalScore),
            completed: true,
            won: true,
            accuracy: acc,
            durationSec: timer.elapsedSec,
            meta: { mistakes, difficulty },
          });
        }, 500);
      }
    },
    [solution, timer.elapsedSec, mistakes, cfg.mult, totalEmpty, onComplete, difficulty]
  );

  const applyDigit = useCallback(
    (num) => {
      if (!started || paused || solved || !selected || !board || !initial) return;
      const [r, c] = selected;
      if (initial[r][c] !== 0) return;

      const key = `${r}-${c}`;
      if (noteMode && num !== 0) {
        setNotes((prev) => {
          const cur = new Set(prev[key] || []);
          if (cur.has(num)) cur.delete(num);
          else cur.add(num);
          return { ...prev, [key]: cur };
        });
        playSfx('click');
        return;
      }

      if (board[r][c] === num) return;
      setUndoStack((u) => [...u.slice(-40), cloneBoard(board)]);
      setRedoStack([]);

      const next = cloneBoard(board);
      next[r][c] = num;
      setBoard(next);
      if (num !== 0 && solution && num !== solution[r][c]) {
        setMistakes((m) => m + 1);
        playSfx('error');
      } else {
        playSfx('sudoku-write');
      }
      if (num !== 0 && notes[key]) {
        setNotes((prev) => ({ ...prev, [key]: new Set() }));
      }
      checkWin(next);
    },
    [started, paused, solved, selected, board, initial, noteMode, solution, notes, playSfx, checkWin]
  );

  // Power-Up: Reveal valid cell
  useEffect(() => {
    if (!powerUpSignal || powerUpSignal.id !== 'sm-reveal') return;
    if (powerUpSignal.seq === lastPuSeqRef.current) return;
    lastPuSeqRef.current = powerUpSignal.seq;
    if (!board || !solution || solved) return;

    let target = selected && board[selected[0]][selected[1]] === 0 ? selected : null;
    if (!target) {
      for (let r = 0; r < 9 && !target; r++) {
        for (let c = 0; c < 9 && !target; c++) {
          if (board[r][c] === 0 || board[r][c] !== solution[r][c]) target = [r, c];
        }
      }
    }
    if (!target) return;
    const [r, c] = target;
    setUndoStack((u) => [...u.slice(-40), cloneBoard(board)]);
    const next = cloneBoard(board);
    next[r][c] = solution[r][c];
    setBoard(next);
    setSelected([r, c]);
    playSfx('word-reveal');
    checkWin(next);
  }, [powerUpSignal, board, solution, solved, selected, playSfx, checkWin]);

  const handleUndo = () => {
    if (!undoStack.length || solved) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, cloneBoard(board)]);
    setUndoStack((u) => u.slice(0, -1));
    setBoard(prev);
    playSfx('click');
  };

  const handleRedo = () => {
    if (!redoStack.length || solved) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, cloneBoard(board)]);
    setRedoStack((r) => r.slice(0, -1));
    setBoard(next);
    playSfx('click');
  };

  const handleResetPuzzle = () => {
    if (!initial) return;
    setBoard(cloneBoard(initial));
    setNotes({});
    setUndoStack([]);
    setRedoStack([]);
    setMistakes(0);
    setSolved(false);
    playSfx('click');
  };

  // Keyboard support
  useEffect(() => {
    if (!started || paused || solved) return;
    const onKey = (e) => {
      if (e.key >= '1' && e.key <= '9') {
        applyDigit(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        applyDigit(0);
      } else if (e.key.toLowerCase() === 'n') {
        setNoteMode((v) => !v);
      } else if (selected) {
        const [r, c] = selected;
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelected([Math.max(0, r - 1), c]); }
        if (e.key === 'ArrowDown') { e.preventDefault(); setSelected([Math.min(8, r + 1), c]); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); setSelected([r, Math.max(0, c - 1)]); }
        if (e.key === 'ArrowRight') { e.preventDefault(); setSelected([r, Math.min(8, c + 1)]); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, paused, solved, applyDigit, selected]);

  const startGame = () => {
    playSfx('click');
    timer.reset();
    const { puzzle, solution: sol } = generateSudoku(difficulty);
    setInitial(cloneBoard(puzzle));
    setBoard(cloneBoard(puzzle));
    setSolution(sol);
    setNotes({});
    setSelected(null);
    setUndoStack([]);
    setRedoStack([]);
    setMistakes(0);
    setNoteMode(false);
    setSolved(false);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-8">
        <div className="space-y-2 max-w-md">
          <Badge tone="accent">Puzzle & Logic</Badge>
          <h2 className="text-3xl font-bold text-[var(--text)]">Sudoku Mini</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Every 9×9 board is freshly generated via backtracking and verified for accuracy. Includes pencil notes, conflict checks, and full undo/redo.
          </p>
        </div>
        <DifficultySelector value={difficulty} onChange={onDifficultyChange} difficulties={game.difficulties} />
        <Button variant="dark" size="lg" onClick={startGame}>
          <Play size={16} fill="currentColor" /> Generate Puzzle
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 py-1">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant={noteMode ? 'primary' : 'secondary'} size="xs" onClick={() => setNoteMode((v) => !v)}>
          <Pencil size={13} /> Notes {noteMode ? 'ON' : 'OFF'}
        </Button>
        <Button variant="secondary" size="xs" onClick={handleUndo} disabled={!undoStack.length}>
          <Undo2 size={13} /> Undo
        </Button>
        <Button variant="secondary" size="xs" onClick={handleRedo} disabled={!redoStack.length}>
          <Redo2 size={13} /> Redo
        </Button>
        <Button variant="secondary" size="xs" onClick={() => setShowErrors((v) => !v)}>
          <Eye size={13} /> Errors {showErrors ? 'ON' : 'OFF'}
        </Button>
        <Button variant="ghost" size="xs" onClick={handleResetPuzzle}>
          <RotateCcw size={13} /> Reset
        </Button>
      </div>

      {/* 9x9 Board */}
      <div className="w-full max-w-[410px] aspect-square grid grid-cols-9 border-2 border-[var(--text)] rounded-2xl overflow-hidden bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        {board.map((row, r) =>
          row.map((val, c) => {
            const key = `${r}-${c}`;
            const isFixed = initial[r][c] !== 0;
            const isSel = selected && selected[0] === r && selected[1] === c;
            const isPeer = selected && (selected[0] === r || selected[1] === c || (Math.floor(selected[0] / 3) === Math.floor(r / 3) && Math.floor(selected[1] / 3) === Math.floor(c / 3)));
            const isConflict = showErrors && conflicts.has(key);
            const cellNotes = notes[key];

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected([r, c])}
                className={`relative flex items-center justify-center font-display text-sm sm:text-base cursor-pointer select-none transition-colors border-[var(--border)] ${
                  c % 3 === 2 && c !== 8 ? 'border-r-2 border-r-[var(--text)]/70' : 'border-r'
                } ${r % 3 === 2 && r !== 8 ? 'border-b-2 border-b-[var(--text)]/70' : 'border-b'} ${
                  isSel
                    ? 'bg-[var(--accent-soft)]'
                    : isConflict
                    ? 'bg-[var(--danger-soft)]'
                    : isPeer
                    ? 'bg-[var(--bg-subtle)]/55'
                    : 'bg-[var(--surface)]'
                }`}
                style={{
                  color: isConflict
                    ? 'var(--danger)'
                    : isFixed
                    ? 'var(--text)'
                    : 'var(--accent)',
                  fontWeight: isFixed ? 700 : 600,
                }}
              >
                {val !== 0 ? (
                  val
                ) : cellNotes && cellNotes.size > 0 ? (
                  <span className="text-[8px] sm:text-[9px] leading-tight text-[var(--text-muted)] grid grid-cols-3 w-full h-full p-0.5 place-items-center">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                      <span key={n}>{cellNotes.has(n) ? n : ''}</span>
                    ))}
                  </span>
                ) : null}
              </button>
            );
          })
        )}
      </div>

      {/* Keypad */}
      <div className="flex flex-wrap justify-center gap-1.5 max-w-[430px]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => applyDigit(n)}
            className="w-9 h-10 sm:w-10 sm:h-11 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] font-display font-bold text-base text-[var(--text)] cursor-pointer transition-colors"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => applyDigit(0)}
          aria-label="Erase cell"
          className="px-3 h-10 sm:h-11 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text)] cursor-pointer flex items-center justify-center"
        >
          <Eraser size={16} />
        </button>
      </div>
    </div>
  );
}
