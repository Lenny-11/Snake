const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const startBtn = document.getElementById('start');
const scoreDisplay = document.getElementById('score');
const msgElement = document.getElementById('msg');

const CELL_SIZE = 15, ROWS = 20, COLS = 20;
const TICK_MS = 120;

let snake, dir, nextDir, food, score, timer;

const rand = n => Math.floor(Math.random() * n);

function placeFood() {
    do {
        food = { x: rand(COLS), y: rand(ROWS) };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1ae457';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
    });

    ctx.fillStyle = '#ff0000';
    ctx.fillRect(food.x * CELL_SIZE, food.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
}

function reset() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    dir = { x: 1, y: 0 };
    nextDir = dir;
    score = 0;
    scoreDisplay.textContent = score;
    placeFood();
    draw();
}

function gameOver() {
    clearInterval(timer);
    msgElement.textContent = 'Game Over! Press Start to play again.';
    startBtn.disabled = false;
}

function step() {
    dir = nextDir;

    // Move the head one cell, wrapping around the edges
    const head = {
        x: (snake[0].x + dir.x + COLS) % COLS,
        y: (snake[0].y + dir.y + ROWS) % ROWS
    };

    // The tail cell is about to move away, so it is safe to move into
    // it unless we are eating (in which case the tail stays).
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (body.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (eating) {
        score++;
        scoreDisplay.textContent = score;
        placeFood();
    } else {
        snake.pop();
    }

    draw();
}

function start() {
    clearInterval(timer);
    reset();
    msgElement.textContent = 'Use arrow keys or WASD';
    startBtn.disabled = true;
    startBtn.blur();
    timer = setInterval(step, TICK_MS);
}

const KEY_DIRS = {
    ArrowUp:    { x: 0,  y: -1 }, w: { x: 0,  y: -1 },
    ArrowDown:  { x: 0,  y: 1 },  s: { x: 0,  y: 1 },
    ArrowLeft:  { x: -1, y: 0 },  a: { x: -1, y: 0 },
    ArrowRight: { x: 1,  y: 0 },  d: { x: 1,  y: 0 }
};

document.addEventListener('keydown', e => {
    const wanted = KEY_DIRS[e.key] || KEY_DIRS[e.key.toLowerCase()];
    if (!wanted) return;
    e.preventDefault(); // stop arrow keys from scrolling the page

    // Compare with the direction actually moved last tick, so two quick
    // key presses can't make the snake reverse into itself.
    if (wanted.x === -dir.x && wanted.y === -dir.y) return;
    nextDir = wanted;
});

startBtn.addEventListener('click', start);

reset();
