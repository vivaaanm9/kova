/**
 * Tic-Tac-Toe Pro mathematically optimal AI engine.
 * Expert tier uses complete Minimax search — guarantees zero losing moves.
 */
export const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6],            // diags
];

export function checkWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every(Boolean)) return { winner: 'draw', line: [] };
  return null;
}

function getEmpty(board) {
  const out = [];
  for (let i = 0; i < 9; i++) if (!board[i]) out.push(i);
  return out;
}

function minimax(board, isMaximizing, aiMark, humanMark, depth = 0) {
  const res = checkWinner(board);
  if (res) {
    if (res.winner === aiMark) return 10 - depth;
    if (res.winner === humanMark) return depth - 10;
    return 0;
  }

  const empties = getEmpty(board);
  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of empties) {
      board[idx] = aiMark;
      best = Math.max(best, minimax(board, false, aiMark, humanMark, depth + 1));
      board[idx] = null;
    }
    return best;
  } else {
    let best = Infinity;
    for (const idx of empties) {
      board[idx] = humanMark;
      best = Math.min(best, minimax(board, true, aiMark, humanMark, depth + 1));
      board[idx] = null;
    }
    return best;
  }
}

export function getBestMove(board, forMark, opponentMark) {
  const copy = [...board];
  const empties = getEmpty(copy);
  if (empties.length === 0) return -1;
  // Opening optimization for empty board
  if (empties.length === 9) return 4;

  let bestScore = -Infinity;
  let bestMove = empties[0];
  for (const idx of empties) {
    copy[idx] = forMark;
    const score = minimax(copy, false, forMark, opponentMark, 0);
    copy[idx] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMove = idx;
    }
  }
  return bestMove;
}

function findImmediateTactic(board, mark) {
  for (const [a, b, c] of WIN_LINES) {
    const line = [board[a], board[b], board[c]];
    const markCount = line.filter((v) => v === mark).length;
    const emptyIdx = [a, b, c].find((i) => !board[i]);
    if (markCount === 2 && emptyIdx !== undefined) return emptyIdx;
  }
  return -1;
}

export function chooseAiMove(board, difficulty, aiMark = 'O', humanMark = 'X') {
  const empties = getEmpty(board);
  if (!empties.length) return -1;

  if (difficulty === 'Easy') {
    return empties[Math.floor(Math.random() * empties.length)];
  }

  if (difficulty === 'Medium') {
    const win = findImmediateTactic(board, aiMark);
    if (win !== -1) return win;
    const block = findImmediateTactic(board, humanMark);
    if (block !== -1 && Math.random() < 0.72) return block;
    if (!board[4] && Math.random() < 0.5) return 4;
    return empties[Math.floor(Math.random() * empties.length)];
  }

  if (difficulty === 'Hard') {
    if (Math.random() < 0.85) return getBestMove(board, aiMark, humanMark);
    const win = findImmediateTactic(board, aiMark);
    if (win !== -1) return win;
    const block = findImmediateTactic(board, humanMark);
    if (block !== -1) return block;
    return empties[Math.floor(Math.random() * empties.length)];
  }

  // Expert: Strictly optimal Minimax
  return getBestMove(board, aiMark, humanMark);
}
