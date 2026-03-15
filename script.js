/**
 * Tic-Tac-Toe Game
 * Features: Two-player mode, AI opponent with Minimax algorithm, score tracking
 */

// ============================================
// DOM Elements
// ============================================
const cells = document.querySelectorAll('.cell');
const gameBoard = document.getElementById('game-board');
const gameStatus = document.getElementById('game-status');
const xScoreEl = document.getElementById('x-score');
const oScoreEl = document.getElementById('o-score');
const drawScoreEl = document.getElementById('draw-score');
const newGameBtn = document.getElementById('new-game-btn');
const resetScoresBtn = document.getElementById('reset-scores-btn');
const pvpBtn = document.getElementById('pvp-btn');
const pvaiBtn = document.getElementById('pvai-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalSubtitle = document.getElementById('modal-subtitle');
const winnerIcon = document.getElementById('winner-icon');
const modalPlayAgain = document.getElementById('modal-play-again');

// ============================================
// Game State
// ============================================
let gameState = {
    board: ['', '', '', '', '', '', '', '', ''],
    currentPlayer: 'X',
    gameActive: true,
    isAIMode: false,
    scores: {
        X: 0,
        O: 0,
        draws: 0
    }
};

// Winning combinations
const WINNING_COMBINATIONS = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Diagonal
    [2, 4, 6]  // Anti-diagonal
];

// ============================================
// Initialization
// ============================================
function init() {
    loadScores();
    updateScoreboard();
    attachEventListeners();
    updateStatus();
}

function attachEventListeners() {
    // Cell clicks
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });

    // Mode buttons
    pvpBtn.addEventListener('click', () => setGameMode(false));
    pvaiBtn.addEventListener('click', () => setGameMode(true));

    // Control buttons
    newGameBtn.addEventListener('click', resetGame);
    resetScoresBtn.addEventListener('click', resetScores);

    // Modal
    modalPlayAgain.addEventListener('click', () => {
        hideModal();
        resetGame();
    });

    // Close modal on overlay click
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            hideModal();
        }
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            hideModal();
        }
    });
}

// ============================================
// Game Logic
// ============================================
function handleCellClick(e) {
    const cell = e.target;
    const cellIndex = parseInt(cell.dataset.cellIndex);

    // Check if cell is already taken or game is not active
    if (gameState.board[cellIndex] !== '' || !gameState.gameActive) {
        return;
    }

    // Make the move
    makeMove(cellIndex);

    // Check for winner or draw
    const result = checkGameEnd();
    
    if (result) {
        handleGameEnd(result);
        return;
    }

    // Switch player
    switchPlayer();

    // AI move if in AI mode and it's AI's turn
    if (gameState.isAIMode && gameState.currentPlayer === 'O' && gameState.gameActive) {
        // Add slight delay for better UX
        setTimeout(() => {
            const aiMove = getBestMove();
            if (aiMove !== -1) {
                makeMove(aiMove);
                const result = checkGameEnd();
                if (result) {
                    handleGameEnd(result);
                    return;
                }
                switchPlayer();
            }
        }, 500);
    }
}

function makeMove(cellIndex) {
    gameState.board[cellIndex] = gameState.currentPlayer;
    const cell = cells[cellIndex];
    cell.textContent = gameState.currentPlayer;
    cell.classList.add(gameState.currentPlayer.toLowerCase(), 'taken');
}

function switchPlayer() {
    gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
}

function checkGameEnd() {
    // Check for winner
    for (const combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;
        if (
            gameState.board[a] &&
            gameState.board[a] === gameState.board[b] &&
            gameState.board[a] === gameState.board[c]
        ) {
            return {
                winner: gameState.board[a],
                combination: combination
            };
        }
    }

    // Check for draw
    if (!gameState.board.includes('')) {
        return { winner: null, combination: null };
    }

    return null;
}

function handleGameEnd(result) {
    gameState.gameActive = false;

    if (result.winner) {
        // Highlight winning cells
        result.combination.forEach(index => {
            cells[index].classList.add('winner');
        });

        // Update score
        gameState.scores[result.winner]++;
        saveScores();
        updateScoreboard();

        // Show modal
        showWinnerModal(result.winner);
    } else {
        // Draw
        gameState.scores.draws++;
        saveScores();
        updateScoreboard();
        showDrawModal();
    }
}

// ============================================
// AI Logic (Minimax Algorithm)
// ============================================
function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = -1;

    for (let i = 0; i < 9; i++) {
        if (gameState.board[i] === '') {
            gameState.board[i] = 'O';
            const score = minimax(gameState.board, 0, false);
            gameState.board[i] = '';
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

function minimax(board, depth, isMaximizing) {
    const result = checkWinner(board);
    
    if (result !== null) {
        if (result === 'O') return 10 - depth;
        if (result === 'X') return depth - 10;
        return 0; // Draw
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                const score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                const score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkWinner(board) {
    // Check winning combinations
    for (const combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }

    // Check for draw
    if (!board.includes('')) {
        return 'draw';
    }

    return null;
}

// ============================================
// UI Updates
// ============================================
function updateStatus() {
    const indicator = gameState.currentPlayer === 'X' ? 
        '<span class="player-indicator x">X</span>' : 
        '<span class="player-indicator o">O</span>';
    
    let statusText = "'s turn";
    
    if (gameState.isAIMode && gameState.currentPlayer === 'O') {
        statusText = " (AI) is thinking...";
    }
    
    gameStatus.innerHTML = `${indicator}<span class="status-text">${statusText}</span>`;
}

function updateScoreboard() {
    xScoreEl.textContent = gameState.scores.X;
    oScoreEl.textContent = gameState.scores.O;
    drawScoreEl.textContent = gameState.scores.draws;
}

function setGameMode(isAI) {
    gameState.isAIMode = isAI;
    
    // Update button states
    pvpBtn.classList.toggle('active', !isAI);
    pvaiBtn.classList.toggle('active', isAI);
    
    // Reset game when changing modes
    resetGame();
}

// ============================================
// Modal Functions
// ============================================
function showWinnerModal(winner) {
    const isAI = gameState.isAIMode && winner === 'O';
    
    winnerIcon.textContent = winner === 'X' ? '🎉' : (isAI ? '🤖' : '🎉');
    modalTitle.textContent = isAI ? 'AI Wins!' : `Player ${winner} Wins!`;
    modalTitle.className = 'modal-title ' + (winner === 'X' ? 'x-wins' : 'o-wins');
    modalSubtitle.textContent = isAI ? 'Better luck next time!' : 'Congratulations!';
    
    showModal();
}

function showDrawModal() {
    winnerIcon.textContent = '🤝';
    modalTitle.textContent = "It's a Draw!";
    modalTitle.className = 'modal-title draw';
    modalSubtitle.textContent = 'Great match! Try again?';
    
    showModal();
}

function showModal() {
    modalOverlay.classList.add('active');
}

function hideModal() {
    modalOverlay.classList.remove('active');
}

// ============================================
// Game Reset Functions
// ============================================
function resetGame() {
    // Reset state
    gameState.board = ['', '', '', '', '', '', '', '', ''];
    gameState.currentPlayer = 'X';
    gameState.gameActive = true;

    // Reset cells
    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });

    // Update status
    updateStatus();
}

function resetScores() {
    gameState.scores = { X: 0, O: 0, draws: 0 };
    saveScores();
    updateScoreboard();
    resetGame();
}

// ============================================
// Local Storage
// ============================================
function saveScores() {
    localStorage.setItem('tictactoe-scores', JSON.stringify(gameState.scores));
}

function loadScores() {
    const savedScores = localStorage.getItem('tictactoe-scores');
    if (savedScores) {
        gameState.scores = JSON.parse(savedScores);
    }
}

// ============================================
// Start the Game
// ============================================
init();
