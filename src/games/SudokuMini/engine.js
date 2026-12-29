/**
 * Sudoku Mini — proper backtracking generator & strict validator.
 * Every generated puzzle is mathematically guaranteed to originate from a valid 9×9 solution.
 */
export const SUDOKU_CONFIG = {
  Easy: { removeCount: 34, mult: 1.0 },
  Medium: { removeCount: 42, mult: 1.35 },
  Hard: { removeCount: 48, mult: 1.75 },
  Expert: { removeCount: 54, mult: 2.25 },
};

function shuffle(arr) {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function isSafe(grid, r, c, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[r][i] === num || grid[i][c] === num) return false;
  }
  const br = Math.floor(r / 3) * 3;
  const bc = Math.floor(c / 3) * 3;
  for (let dr = 0; dr < 3; dr++) {
    for (let dc = 0; dc < 3; dc++) {
      if (grid[br + dr][bc + dc] === num) return false;
    }
  }
  return true;
}

function solveGrid(grid) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r][c] === 0) {
        const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const n of nums) {
          if (isSafe(grid, r, c, n)) {
            grid[r][c] = n;
            if (solveGrid(grid)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

export function generateSudoku(difficulty = 'Easy') {
  const cfg = SUDOKU_CONFIG[difficulty] || SUDOKU_CONFIG.Easy;
  const solution = Array.from({ length: 9 }, () => Array(9).fill(0));
  solveGrid(solution);

  const puzzle = solution.map((row) => [...row]);
  const positions = shuffle(Array.from({ length: 81 }, (_, i) => i));
  let removed = 0;
  for (const pos of positions) {
    if (removed >= cfg.removeCount) break;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    puzzle[r][c] = 0;
    removed += 1;
  }

  return { puzzle, solution };
}

export function findConflicts(board) {
  const conflicts = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (!val) continue;
      // Row & Col
      for (let i = 0; i < 9; i++) {
        if (i !== c && board[r][i] === val) {
          conflicts.add(`${r}-${c}`);
          conflicts.add(`${r}-${i}`);
        }
        if (i !== r && board[i][c] === val) {
          conflicts.add(`${r}-${c}`);
          conflicts.add(`${i}-${c}`);
        }
      }
      // 3x3 box
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          const rr = br + dr;
          const cc = bc + dc;
          if ((rr !== r || cc !== c) && board[rr][cc] === val) {
            conflicts.add(`${r}-${c}`);
            conflicts.add(`${rr}-${cc}`);
          }
        }
      }
    }
  }
  return conflicts;
}

export function isBoardSolved(board, solution) {
  if (findConflicts(board).size > 0) return false;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) return false;
      if (solution && board[r][c] !== solution[r][c]) return false;
    }
  }
  return true;
}
