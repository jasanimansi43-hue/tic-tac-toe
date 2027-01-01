const WIN_PATTERNS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const cells = Array.from(document.querySelectorAll(".cell"));
const statusEl = document.getElementById("status");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");
const oLabelEl = document.getElementById("o-label");
const modePvpBtn = document.getElementById("mode-pvp");
const modeAiBtn = document.getElementById("mode-ai");
const restartBtn = document.getElementById("restart-btn");
const resetScoreBtn = document.getElementById("reset-score-btn");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let vsAI = false;
let aiThinking = false;
let aiTimer = null;
const scores = { X: 0, O: 0, draw: 0 };

function findWinner(state) {
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return { player: state[a], pattern };
    }
  }
  return null;
}

function updateScoreboard() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function getPlayerLabel(player) {
  if (vsAI && player === "O") return "Computer";
  return `Player ${player}`;
}

function renderCell(index, player) {
  const cell = cells[index];
  cell.textContent = player;
  cell.classList.add(player.toLowerCase());
  cell.disabled = true;
}

function endGame(result) {
  gameOver = true;
  cells.forEach((cell) => {
    cell.disabled = true;
  });

  if (result) {
    result.pattern.forEach((i) => cells[i].classList.add("win"));
    scores[result.player] += 1;
    statusEl.textContent = `${getPlayerLabel(result.player)} wins!`;
  } else {
    scores.draw += 1;
    statusEl.textContent = "It's a draw!";
  }

  updateScoreboard();
}

function makeMove(index) {
  if (gameOver || board[index] !== "") return;

  board[index] = currentPlayer;
  renderCell(index, currentPlayer);

  const result = findWinner(board);
  if (result) {
    endGame(result);
    return;
  }

  if (board.every((cell) => cell !== "")) {
    endGame(null);
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusEl.textContent = `${getPlayerLabel(currentPlayer)}'s turn`;

  if (vsAI && currentPlayer === "O") {
    aiThinking = true;
    aiTimer = setTimeout(() => {
      aiThinking = false;
      const move = getBestMove(board);
      if (move !== null) {
        makeMove(move);
      }
    }, 300);
  }
}

function minimax(state, isMaximizing, depth) {
  const result = findWinner(state);
  if (result) {
    return result.player === "O" ? 10 - depth : depth - 10;
  }
  if (state.every((cell) => cell !== "")) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (state[i] === "") {
        state[i] = "O";
        bestScore = Math.max(bestScore, minimax(state, false, depth + 1));
        state[i] = "";
      }
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (let i = 0; i < 9; i++) {
    if (state[i] === "") {
      state[i] = "X";
      bestScore = Math.min(bestScore, minimax(state, true, depth + 1));
      state[i] = "";
    }
  }
  return bestScore;
}

function getBestMove(state) {
  let bestScore = -Infinity;
  let bestMove = null;
  for (let i = 0; i < 9; i++) {
    if (state[i] === "") {
      state[i] = "O";
      const score = minimax(state, false, 0);
      state[i] = "";
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  return bestMove;
}

function startNewGame() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
  aiThinking = false;
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  statusEl.textContent = `${getPlayerLabel(currentPlayer)}'s turn`;

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("x", "o", "win");
  });
}

function setMode(enableAI) {
  vsAI = enableAI;
  modePvpBtn.classList.toggle("active", !vsAI);
  modeAiBtn.classList.toggle("active", vsAI);
  oLabelEl.textContent = vsAI ? "Computer" : "Player O";
  scores.X = 0;
  scores.O = 0;
  scores.draw = 0;
  updateScoreboard();
  startNewGame();
}

cells.forEach((cell) => {
  cell.addEventListener("click", () => {
    if (aiThinking) return;
    const index = Number(cell.dataset.index);
    makeMove(index);
  });
});

modePvpBtn.addEventListener("click", () => setMode(false));
modeAiBtn.addEventListener("click", () => setMode(true));
restartBtn.addEventListener("click", startNewGame);
resetScoreBtn.addEventListener("click", () => {
  scores.X = 0;
  scores.O = 0;
  scores.draw = 0;
  updateScoreboard();
  startNewGame();
});
