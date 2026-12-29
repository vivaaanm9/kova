/**
 * 2048 Fusion pure mathematically verified engine.
 */
export const FUSION_CONFIG = {
  Easy: { size: 5, targetTile: 512 },
  Medium: { size: 4, targetTile: 1024 },
  Hard: { size: 4, targetTile: 2048 },
  Expert: { size: 4, targetTile: 4096 },
};

export function createEmptyBoard(size) {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

export function addRandomTile(board) {
  const empty = [];
  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board.length; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (!empty.length) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneBoard(board);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

export function initBoard(size) {
  return addRandomTile(addRandomTile(createEmptyBoard(size)));
}

function slideAndMergeLine(line) {
  const compact = line.filter((v) => v !== 0);
  const merged = [];
  let scoreGained = 0;
  let merges = 0;

  for (let i = 0; i < compact.length; i++) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const val = compact[i] * 2;
      merged.push(val);
      scoreGained += val;
      merges += 1;
      i += 1;
    } else {
      merged.push(compact[i]);
    }
  }
  while (merged.length < line.length) merged.push(0);
  const moved = merged.some((v, idx) => v !== line[idx]);
  return { line: merged, scoreGained, merges, moved };
}

export function moveBoard(board, direction) {
  const size = board.length;
  const next = createEmptyBoard(size);
  let moved = false;
  let scoreGained = 0;
  let merges = 0;

  if (direction === 'left' || direction === 'right') {
    for (let r = 0; r < size; r++) {
      const line = direction === 'right' ? [...board[r]].reverse() : [...board[r]];
      const res = slideAndMergeLine(line);
      const out = direction === 'right' ? res.line.reverse() : res.line;
      next[r] = out;
      if (res.moved) moved = true;
      scoreGained += res.scoreGained;
      merges += res.merges;
    }
  } else {
    for (let c = 0; c < size; c++) {
      const col = board.map((row) => row[c]);
      const line = direction === 'down' ? [...col].reverse() : col;
      const res = slideAndMergeLine(line);
      const out = direction === 'down' ? res.line.reverse() : res.line;
      for (let r = 0; r < size; r++) next[r][c] = out[r];
      if (res.moved) moved = true;
      scoreGained += res.scoreGained;
      merges += res.merges;
    }
  }

  return { board: moved ? addRandomTile(next) : board, moved, scoreGained, merges };
}

export function getMaxTile(board) {
  let max = 0;
  for (const row of board) for (const v of row) if (v > max) max = v;
  return max;
}

export function canMove(board) {
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < size && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < size && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}
