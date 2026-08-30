/**
 * ============================================================================
 * Tic-Tac-Toe Web Application - JavaScript Engine
 * Author: Senior SDE Frontend Architecture
 * Tech Stack: Vanilla JavaScript (ES6+), Production-Ready, Modular Architecture
 * ============================================================================
 */

'use strict';

// ============================================================================
// 1. GAME CONSTANTS & CONFIGURATION
// ============================================================================

/**
 * Total number of cells on a standard 3x3 board.
 */
const BOARD_SIZE = 9;

/**
 * Player mark representations.
 */
const PLAYERS = Object.freeze({
  X: 'X',
  O: 'O'
});

/**
 * Available game mode identifiers.
 */
const GAME_MODES = Object.freeze({
  PVP: 'pvp',   // Player vs Player
  PVAI: 'pvai'  // Player vs AI
});

/**
 * All 8 possible winning line indices on a 3x3 board:
 * 3 Rows, 3 Columns, and 2 Diagonals.
 */
const WINNING_COMBINATIONS = Object.freeze([
  // Rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Columns
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonals
  [0, 4, 8],
  [2, 4, 6]
]);

/**
 * Artificial response delay (ms) for the AI opponent to simulate realistic thinking.
 */
const AI_THINKING_DELAY_MS = 380;

// ============================================================================
// 2. CENTRALIZED GAME STATE
// ============================================================================

/**
 * Single Source of Truth for the application state.
 */
const gameState = {
  board: Array(BOARD_SIZE).fill(null),
  currentPlayer: PLAYERS.X,
  gameMode: GAME_MODES.PVAI,
  isGameOver: false,
  winner: null,            // 'X' | 'O' | 'draw' | null
  winningLine: null,       // Array of 3 winning indices e.g. [0, 1, 2] | null
  isAIThinking: false,     // Locks user input when AI is computing move
  scores: {
    X: 0,
    O: 0,
    draws: 0
  }
};

// ============================================================================
// 3. DOM ELEMENT REFERENCES (CACHED)
// ============================================================================

const DOM = {
  board: document.getElementById('game-board'),
  cells: Array.from(document.querySelectorAll('.cell')),
  statusBanner: document.getElementById('status-banner'),
  statusText: document.getElementById('status-text'),
  statusIcon: document.getElementById('status-icon'),
  scoreX: document.getElementById('score-x'),
  scoreO: document.getElementById('score-o'),
  scoreDraws: document.getElementById('score-draws'),
  scoreCardX: document.getElementById('score-card-x'),
  scoreCardO: document.getElementById('score-card-o'),
  playerXLabel: document.getElementById('player-x-label'),
  playerOLabel: document.getElementById('player-o-label'),
  modePvaiBtn: document.getElementById('mode-pvai'),
  modePvpBtn: document.getElementById('mode-pvp'),
  restartBtn: document.getElementById('restart-btn'),
  resetScoreBtn: document.getElementById('reset-score-btn')
};

// ============================================================================
// 4. CORE GAME LOGIC & STATE MUTATORS
// ============================================================================

/**
 * Validates whether a move can legally be made at the specified index.
 * 
 * @param {number} index - Board index (0-8)
 * @returns {boolean}
 */
function isValidMove(index) {
  if (gameState.isGameOver) return false;
  if (gameState.isAIThinking) return false;
  if (index < 0 || index >= BOARD_SIZE) return false;
  if (gameState.board[index] !== null) return false;
  return true;
}

/**
 * Checks the given board for any of the 8 winning combinations.
 * 
 * @param {Array<string|null>} board - The 9-cell board array
 * @returns {{ winner: string, line: number[] } | null}
 */
function checkWinner(board) {
  for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
    const [a, b, c] = WINNING_COMBINATIONS[i];
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        line: [a, b, c]
      };
    }
  }
  return null;
}

/**
 * Checks whether the current board is fully occupied without a winner (Draw).
 * 
 * @param {Array<string|null>} board - The 9-cell board array
 * @returns {boolean}
 */
function checkDraw(board) {
  const isFull = board.every(cell => cell !== null);
  const hasWinner = checkWinner(board) !== null;
  return isFull && !hasWinner;
}

/**
 * Executes a move on the state board, updates DOM cell, and verifies game end.
 * 
 * @param {number} index - Target cell index
 * @param {string} player - Player mark ('X' or 'O')
 * @returns {boolean} True if move completed successfully
 */
function makeMove(index, player) {
  // Update state
  gameState.board[index] = player;

  // Update specific cell UI
  renderCell(index, player);

  // Check terminal conditions
  const winResult = checkWinner(gameState.board);
  if (winResult) {
    handleGameOver(winResult.winner, winResult.line);
    return true;
  }

  if (checkDraw(gameState.board)) {
    handleGameOver('draw', null);
    return true;
  }

  return false;
}

/**
 * Switches current active player turn and refreshes turn UI.
 */
function switchPlayer() {
  gameState.currentPlayer = gameState.currentPlayer === PLAYERS.X ? PLAYERS.O : PLAYERS.X;
  updateTurnUI();
}

/**
 * Finalizes the game when a win or draw condition occurs.
 * 
 * @param {string} outcome - 'X' | 'O' | 'draw'
 * @param {number[] | null} line - Indices of the 3 winning cells or null for draw
 */
function handleGameOver(outcome, line) {
  gameState.isGameOver = true;
  gameState.winner = outcome;
  gameState.winningLine = line;

  if (outcome === 'draw') {
    gameState.scores.draws++;
  } else if (outcome === PLAYERS.X) {
    gameState.scores.X++;
  } else if (outcome === PLAYERS.O) {
    gameState.scores.O++;
  }

  updateScoreUI();
  renderGameOverUI(outcome, line);
}

// ============================================================================
// 5. UNBEATABLE AI IMPLEMENTATION (MINIMAX ALGORITHM)
// ============================================================================

/**
 * Minimax Recursive Evaluation Algorithm.
 * 
 * Minimax is a decision-making algorithm used in game theory and artificial intelligence.
 * It provides an optimal move for the AI by exploring all possible future game states.
 * 
 * Base cases:
 * - AI Wins: returns (+10 - depth) -> favors faster wins
 * - Human Wins: returns (-10 + depth) -> delays loss against optimal opponent
 * - Draw: returns 0
 * 
 * Recursive Step:
 * - Maximizing Turn (AI): Evaluates all legal moves and chooses maximum possible score.
 * - Minimizing Turn (Human): Evaluates all legal moves assuming human chooses the minimum score.
 * 
 * @param {Array<string|null>} board - Current virtual board state
 * @param {number} depth - Recursion depth
 * @param {boolean} isMaximizing - True if current branch turn belongs to AI
 * @param {string} aiPlayer - Mark representing AI ('O')
 * @param {string} humanPlayer - Mark representing Human ('X')
 * @returns {number} The minimax score for the evaluated branch
 */
function minimax(board, depth, isMaximizing, aiPlayer, humanPlayer) {
  // 1. Base Terminal State Checks
  const winResult = checkWinner(board);
  if (winResult) {
    if (winResult.winner === aiPlayer) {
      return 10 - depth; // Positive score for AI win, discounted by depth
    } else if (winResult.winner === humanPlayer) {
      return depth - 10; // Negative score for Human win, penalized by depth
    }
  }

  if (checkDraw(board)) {
    return 0; // Neutral score for Draw
  }

  // 2. Recursive Search
  if (isMaximizing) {
    let maxScore = -Infinity;
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (board[i] === null) {
        // Place mark (Simulate move)
        board[i] = aiPlayer;
        const score = minimax(board, depth + 1, false, aiPlayer, humanPlayer);
        // Backtrack
        board[i] = null;
        maxScore = Math.max(maxScore, score);
      }
    }
    return maxScore;
  } else {
    let minScore = Infinity;
    for (let i = 0; i < BOARD_SIZE; i++) {
      if (board[i] === null) {
        // Place mark (Simulate move)
        board[i] = humanPlayer;
        const score = minimax(board, depth + 1, true, aiPlayer, humanPlayer);
        // Backtrack
        board[i] = null;
        minScore = Math.min(minScore, score);
      }
    }
    return minScore;
  }
}

/**
 * Calculates the optimal move for the AI player using Minimax.
 * 
 * @param {Array<string|null>} board - Current board state
 * @param {string} aiPlayer - 'O'
 * @param {string} humanPlayer - 'X'
 * @returns {number} Optimal cell index (0-8)
 */
function getBestMove(board, aiPlayer, humanPlayer) {
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < BOARD_SIZE; i++) {
    if (board[i] === null) {
      board[i] = aiPlayer;
      const score = minimax(board, 0, false, aiPlayer, humanPlayer);
      board[i] = null; // Backtrack

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
}

/**
 * Orchestrates the AI's turn with artificial delay and UI feedback.
 */
function makeAIMove() {
  if (gameState.isGameOver) return;

  gameState.isAIThinking = true;
  renderAIThinkingUI(true);

  setTimeout(() => {
    // Edge case check: verify game state wasn't reset during the timeout delay
    if (!gameState.isAIThinking || gameState.isGameOver || gameState.gameMode !== GAME_MODES.PVAI) {
      gameState.isAIThinking = false;
      renderAIThinkingUI(false);
      return;
    }

    const bestMoveIndex = getBestMove(gameState.board, PLAYERS.O, PLAYERS.X);

    gameState.isAIThinking = false;
    renderAIThinkingUI(false);

    if (bestMoveIndex !== -1) {
      const isGameOver = makeMove(bestMoveIndex, PLAYERS.O);
      if (!isGameOver) {
        switchPlayer();
      }
    }
  }, AI_THINKING_DELAY_MS);
}

// ============================================================================
// 6. EVENT HANDLERS & INPUT CONTROLS
// ============================================================================

/**
 * Handles cell click / tap event.
 * 
 * @param {MouseEvent} event 
 */
function handleCellClick(event) {
  const cell = event.target.closest('.cell');
  if (!cell) return;

  const index = parseInt(cell.dataset.index, 10);

  // Validate move legality and game status
  if (!isValidMove(index)) return;

  if (gameState.gameMode === GAME_MODES.PVP) {
    // Player vs Player
    const isGameOver = makeMove(index, gameState.currentPlayer);
    if (!isGameOver) {
      switchPlayer();
    }
  } else {
    // Player vs AI: Human is 'X'
    if (gameState.currentPlayer !== PLAYERS.X) return;

    const isGameOver = makeMove(index, PLAYERS.X);
    if (!isGameOver) {
      switchPlayer();
      makeAIMove();
    }
  }
}

/**
 * Resets the current board for a new round while preserving scores.
 */
function restartRound() {
  // Reset state
  gameState.board = Array(BOARD_SIZE).fill(null);
  gameState.currentPlayer = PLAYERS.X;
  gameState.isGameOver = false;
  gameState.winner = null;
  gameState.winningLine = null;
  gameState.isAIThinking = false;

  // Clear cells in DOM
  DOM.cells.forEach((cell, idx) => {
    cell.textContent = '';
    cell.className = 'cell';
    cell.disabled = false;
    const row = Math.floor(idx / 3) + 1;
    const col = (idx % 3) + 1;
    cell.setAttribute('aria-label', `Row ${row}, Column ${col}, empty`);
  });

  // Reset status banner & highlights
  updateTurnUI();
}

/**
 * Resets only the score counters to zero.
 */
function resetScore() {
  gameState.scores.X = 0;
  gameState.scores.O = 0;
  gameState.scores.draws = 0;
  updateScoreUI();
}

/**
 * Switches the active game mode between PvAI and PvP.
 * 
 * @param {string} targetMode - 'pvai' | 'pvp'
 */
function switchGameMode(targetMode) {
  if (gameState.gameMode === targetMode) return;

  gameState.gameMode = targetMode;

  // Update Mode buttons
  if (targetMode === GAME_MODES.PVAI) {
    DOM.modePvaiBtn.classList.add('active');
    DOM.modePvaiBtn.setAttribute('aria-checked', 'true');
    DOM.modePvpBtn.classList.remove('active');
    DOM.modePvpBtn.setAttribute('aria-checked', 'false');

    DOM.playerXLabel.textContent = 'Player (X)';
    DOM.playerOLabel.textContent = 'AI (O)';
  } else {
    DOM.modePvpBtn.classList.add('active');
    DOM.modePvpBtn.setAttribute('aria-checked', 'true');
    DOM.modePvaiBtn.classList.remove('active');
    DOM.modePvaiBtn.setAttribute('aria-checked', 'false');

    DOM.playerXLabel.textContent = 'Player 1 (X)';
    DOM.playerOLabel.textContent = 'Player 2 (O)';
  }

  // Restart round for clean mode transition
  restartRound();
}

// ============================================================================
// 7. UI RENDERING & ACCESSIBILITY MANAGEMENT
// ============================================================================

/**
 * Renders a player's mark into a specific board cell with accessibility updates.
 * 
 * @param {number} index - Board index
 * @param {string} player - 'X' | 'O'
 */
function renderCell(index, player) {
  const cell = DOM.cells[index];
  if (!cell) return;

  cell.textContent = player;
  cell.classList.add('filled', player === PLAYERS.X ? 'cell-x' : 'cell-o');

  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  cell.setAttribute('aria-label', `Row ${row}, Column ${col}, marked with ${player}`);
}

/**
 * Updates turn indicators and status banner for active play.
 */
function updateTurnUI() {
  const isX = gameState.currentPlayer === PLAYERS.X;

  // Update Status Banner
  DOM.statusBanner.className = `status-banner ${isX ? 'turn-x' : 'turn-o'}`;
  DOM.statusIcon.innerHTML = '&#x25B6;';

  if (gameState.gameMode === GAME_MODES.PVAI) {
    DOM.statusText.textContent = isX ? "Player X's Turn" : "AI (O)'s Turn";
  } else {
    DOM.statusText.textContent = isX ? "Player 1 (X)'s Turn" : "Player 2 (O)'s Turn";
  }

  // Update active score card highlight
  DOM.scoreCardX.classList.toggle('active-turn', isX);
  DOM.scoreCardO.classList.toggle('active-turn', !isX);
}

/**
 * Displays AI Thinking status animation.
 * 
 * @param {boolean} isThinking 
 */
function renderAIThinkingUI(isThinking) {
  if (isThinking) {
    DOM.statusBanner.className = 'status-banner ai-thinking';
    DOM.statusIcon.innerHTML = '&#x23F3;';
    DOM.statusText.textContent = 'AI is calculating move...';
  } else if (!gameState.isGameOver) {
    updateTurnUI();
  }
}

/**
 * Renders final game outcome (Winning cells highlight, outcome banner).
 * 
 * @param {string} outcome - 'X' | 'O' | 'draw'
 * @param {number[] | null} winningLine 
 */
function renderGameOverUI(outcome, winningLine) {
  // Clear turn highlights on score cards
  DOM.scoreCardX.classList.remove('active-turn');
  DOM.scoreCardO.classList.remove('active-turn');

  if (outcome === 'draw') {
    DOM.statusBanner.className = 'status-banner draw-banner';
    DOM.statusIcon.innerHTML = '&#x1F91D;';
    DOM.statusText.textContent = "Game Draw! It's a Tie.";
  } else {
    DOM.statusBanner.className = 'status-banner winner-banner';
    DOM.statusIcon.innerHTML = '&#x1F3C6;';

    if (gameState.gameMode === GAME_MODES.PVAI) {
      DOM.statusText.textContent = outcome === PLAYERS.X ? 'You Won! Congratulations! 🎉' : 'AI Won the Game! 🤖';
    } else {
      const winnerName = outcome === PLAYERS.X ? 'Player 1 (X)' : 'Player 2 (O)';
      DOM.statusText.textContent = `${winnerName} Wins! 🎉`;
    }

    // Highlight winning cells
    if (winningLine && Array.isArray(winningLine)) {
      winningLine.forEach(idx => {
        DOM.cells[idx].classList.add('winning-cell');
      });
    }
  }

  // Disable all unoccupied cells to prevent extra clicks
  DOM.cells.forEach(cell => {
    if (!cell.textContent) {
      cell.disabled = true;
    }
  });
}

/**
 * Synchronizes score numbers in the UI.
 */
function updateScoreUI() {
  DOM.scoreX.textContent = gameState.scores.X;
  DOM.scoreX.setAttribute('aria-label', `Player X score: ${gameState.scores.X}`);

  DOM.scoreO.textContent = gameState.scores.O;
  DOM.scoreO.setAttribute('aria-label', `Player O score: ${gameState.scores.O}`);

  DOM.scoreDraws.textContent = gameState.scores.draws;
  DOM.scoreDraws.setAttribute('aria-label', `Draws count: ${gameState.scores.draws}`);
}

// ============================================================================
// 8. INITIALIZATION & EVENT BINDING
// ============================================================================

/**
 * Binds DOM event listeners and bootstraps the game.
 */
function initializeGame() {
  // Board cell click delegation
  DOM.board.addEventListener('click', handleCellClick);

  // Game control buttons
  DOM.restartBtn.addEventListener('click', restartRound);
  DOM.resetScoreBtn.addEventListener('click', resetScore);

  // Mode buttons
  DOM.modePvaiBtn.addEventListener('click', () => switchGameMode(GAME_MODES.PVAI));
  DOM.modePvpBtn.addEventListener('click', () => switchGameMode(GAME_MODES.PVP));

  // Initialize initial game view
  restartRound();
  updateScoreUI();
}

// Bootstrap application on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGame);
} else {
  initializeGame();
}
