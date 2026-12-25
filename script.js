// Emoji pool for cards
const EMOJIS = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍑', '🥝', '🍍', '🥥', '🍉', '🍋', '🍊', '🥭', '🍐', '🫐', '🍈', '🍏', '🍅'];

// DOM
const board = document.getElementById('board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const bestEl = document.getElementById('best');
const winMessage = document.getElementById('winMessage');
const winStats = document.getElementById('winStats');
const playAgain = document.getElementById('playAgain');
const diffButtons = document.querySelectorAll('.diff-btn');

// State
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let totalPairs = 0;
let moves = 0;
let timer = null;
let seconds = 0;
let lockBoard = false;
let currentSize = 4;

// Best score key per difficulty
function bestKey() {
    return `memory-best-${currentSize}`;
}

// Load best score
function loadBest() {
    const best = localStorage.getItem(bestKey());
    bestEl.textContent = best ? `${best} moves` : '—';
}

// Save best score
function saveBest() {
    const current = localStorage.getItem(bestKey());
    if (!current || moves < parseInt(current)) {
        localStorage.setItem(bestKey(), moves);
    }
}

// Shuffle
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Format time
function formatTime(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

// Start timer
function startTimer() {
    if (timer) return;
    timer = setInterval(() => {
        seconds++;
        timerEl.textContent = formatTime(seconds);
    }, 1000);
}

// Stop timer
function stopTimer() {
    clearInterval(timer);
    timer = null;
}

// Create board
function createBoard(size) {
    currentSize = size;
    board.innerHTML = '';
    winMessage.classList.add('hidden');

    // Reset state
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    seconds = 0;
    lockBoard = false;
    movesEl.textContent = '0';
    timerEl.textContent = '00:00';
    stopTimer();
    loadBest();

    // Number of pairs: size*size / 2
    // For 4×5 = 20 cards → 10 pairs
    const rows = size;
    const cols = size === 5 ? 4 : size; // 4×5 means 4 rows, 5 columns? Let's do 4 columns × 5 rows
    totalPairs = (rows * cols) / 2;

    // Pick random emojis
    const selected = shuffle([...EMOJIS]).slice(0, totalPairs);
    const deck = shuffle([...selected, ...selected]);

    // Grid columns
    board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    board.style.maxWidth = `${cols * 80}px`;

    // Create cards
    deck.forEach((emoji) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.emoji = emoji;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-front">?</div>
                <div class="card-back">${emoji}</div>
            </div>
        `;

        card.addEventListener('click', () => flipCard(card));
        board.appendChild(card);
        cards.push(card);
    });

    cards = [...board.querySelectorAll('.card')];
}

// Flip card
function flipCard(card) {
    if (lockBoard) return;
    if (card.classList.contains('flipped')) return;
    if (card.classList.contains('matched')) return;

    startTimer();
    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesEl.textContent = moves;
        checkMatch();
    }
}

// Check match
function checkMatch() {
    const [a, b] = flippedCards;
    const isMatch = a.dataset.emoji === b.dataset.emoji;

    if (isMatch) {
        a.classList.add('matched');
        b.classList.add('matched');
        matchedPairs++;
        flippedCards = [];

        if (matchedPairs === totalPairs) {
            winGame();
        }
    } else {
        lockBoard = true;
        setTimeout(() => {
            a.classList.remove('flipped');
            b.classList.remove('flipped');
            flippedCards = [];
            lockBoard = false;
        }, 800);
    }
}

// Win
function winGame() {
    stopTimer();
    saveBest();
    loadBest();
    winStats.textContent = `Moves: ${moves} · Time: ${formatTime(seconds)}`;
    winMessage.classList.remove('hidden');
}

// Play again
playAgain.addEventListener('click', () => {
    createBoard(currentSize);
});

// Difficulty switch
diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        diffButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        createBoard(parseInt(btn.dataset.size));
    });
});

// Init
createBoard(4);
