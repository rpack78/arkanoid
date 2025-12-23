// Arkanoid Game Engine
// Canvas and Context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Audio Context for sound effects
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

// Sound effect functions
function playSound(frequency, duration, type = "sine") {
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = frequency;
  oscillator.type = type;

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.01,
    audioContext.currentTime + duration
  );

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
}

function playPaddleSound() {
  // Lower ping sound (around 200Hz)
  playSound(200, 0.1);
}

function playBrickHitSound() {
  // Higher ping sound (around 600Hz)
  playSound(600, 0.08);
}

function playBrickBreakSound(impactSide = "center") {
  // Short crash/breaking sound (multiple frequencies)
  // Vary the frequency based on where the brick was hit
  let baseFreq = 150;
  let secondFreq = 100;

  switch (impactSide) {
    case "left":
      baseFreq = 180; // Higher pitch for left
      secondFreq = 120;
      break;
    case "right":
      baseFreq = 140; // Lower pitch for right
      secondFreq = 90;
      break;
    case "top":
      baseFreq = 200; // Highest pitch for top
      secondFreq = 140;
      break;
    case "bottom":
      baseFreq = 120; // Lowest pitch for bottom
      secondFreq = 80;
      break;
  }

  playSound(baseFreq, 0.15, "sawtooth");
  setTimeout(() => playSound(secondFreq, 0.1, "sawtooth"), 30);
}

function playWallSound() {
  // Tink/tap sound (around 800Hz, very short)
  playSound(800, 0.05);
}

// Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PADDLE_WIDTH = 100;
const PADDLE_HEIGHT = 15;
const BALL_RADIUS = 8;
const BRICK_WIDTH = 75;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 5;
const INITIAL_BALL_SPEED = 4;
const BRICK_OFFSET_TOP = 80;
const BRICK_OFFSET_LEFT = 10;

// Brick colors and properties
const BRICK_TYPES = {
  0: { hits: 0, color: null, points: 0 }, // Empty
  1: { hits: 1, color: "#FF6B6B", points: 50 }, // Red
  2: { hits: 2, color: "#FFD93D", points: 100 }, // Yellow
  3: { hits: 3, color: "#6BCB77", points: 150 }, // Green
  4: { hits: Infinity, color: "#95A5A6", points: 0 }, // Gray (indestructible)
};

// Game State
let gameState = {
  score: 0,
  lives: 3,
  currentLevel: 0,
  isPaused: false,
  isGameOver: false,
  isLevelComplete: false,
  isRunning: false,
  ballStuckToPaddle: true,
};

// Paddle Object
const paddle = {
  x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2,
  y: CANVAS_HEIGHT - 40,
  width: PADDLE_WIDTH,
  height: PADDLE_HEIGHT,
  speed: 8,

  update: function (mouseX) {
    this.x = mouseX - this.width / 2;
    // Keep paddle within canvas bounds
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CANVAS_WIDTH) {
      this.x = CANVAS_WIDTH - this.width;
    }
  },

  draw: function () {
    ctx.fillStyle = "#4ECDC4";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Add gradient effect
    const gradient = ctx.createLinearGradient(
      this.x,
      this.y,
      this.x,
      this.y + this.height
    );
    gradient.addColorStop(0, "#4ECDC4");
    gradient.addColorStop(1, "#44A8A2");
    ctx.fillStyle = gradient;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Add border
    ctx.strokeStyle = "#2C7873";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);
  },
};

// Ball Object
const ball = {
  x: CANVAS_WIDTH / 2,
  y: CANVAS_HEIGHT / 2,
  dx: INITIAL_BALL_SPEED,
  dy: -INITIAL_BALL_SPEED,
  radius: BALL_RADIUS,
  speed: INITIAL_BALL_SPEED,

  update: function () {
    if (gameState.ballStuckToPaddle) {
      // Keep ball centered on paddle
      this.x = paddle.x + paddle.width / 2;
      this.y = paddle.y - this.radius;
    } else {
      this.x += this.dx;
      this.y += this.dy;
    }
  },

  draw: function () {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    const gradient = ctx.createRadialGradient(
      this.x,
      this.y,
      0,
      this.x,
      this.y,
      this.radius
    );
    gradient.addColorStop(0, "#FFE66D");
    gradient.addColorStop(1, "#FF6B6B");
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.closePath();
  },

  reset: function () {
    this.x = paddle.x + paddle.width / 2;
    this.y = paddle.y - this.radius;
    // Predictable angle to the right (45 degrees up and to the right)
    this.dx = INITIAL_BALL_SPEED * 0.707; // cos(45°) ≈ 0.707
    this.dy = -INITIAL_BALL_SPEED * 0.707; // sin(45°) ≈ 0.707
    this.speed = INITIAL_BALL_SPEED;
    gameState.ballStuckToPaddle = true;
  },

  launch: function () {
    gameState.ballStuckToPaddle = false;
  },
};

// Bricks Array
let bricks = [];

// Particles Array
let particles = [];

// Particle Class
class Particle {
  constructor(x, y, color, angle, speed) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.size = Math.random() * 4 + 2; // Random size between 2-6
    this.speed = speed;
    this.angle = angle;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1.0; // 100% life
    this.decay = Math.random() * 0.02 + 0.01; // Random decay rate
    this.gravity = 0.15;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity; // Apply gravity
    this.life -= this.decay;
    this.size *= 0.98; // Shrink slightly
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  isDead() {
    return this.life <= 0 || this.size < 0.5;
  }
}

// Create particles based on collision location
function createParticles(x, y, color, impactSide) {
  const particleCount = Math.floor(Math.random() * 8) + 12; // 12-20 particles

  // Determine particle spray direction based on impact side
  let angleRange = { min: 0, max: Math.PI * 2 }; // Default: all directions

  switch (impactSide) {
    case "left":
      angleRange = { min: Math.PI * 0.25, max: Math.PI * 0.75 }; // Spray right
      break;
    case "right":
      angleRange = { min: Math.PI * 1.25, max: Math.PI * 1.75 }; // Spray left
      break;
    case "top":
      angleRange = { min: 0, max: Math.PI }; // Spray down
      break;
    case "bottom":
      angleRange = { min: Math.PI, max: Math.PI * 2 }; // Spray up
      break;
  }

  for (let i = 0; i < particleCount; i++) {
    const angle =
      angleRange.min + Math.random() * (angleRange.max - angleRange.min);
    const speed = Math.random() * 3 + 2; // Random speed between 2-5
    particles.push(new Particle(x, y, color, angle, speed));
  }
}

// Update all particles
function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    }
  }
}

// Draw all particles
function drawParticles() {
  for (let particle of particles) {
    particle.draw();
  }
}

// Brick Class
class Brick {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.width = BRICK_WIDTH;
    this.height = BRICK_HEIGHT;
    this.type = type;
    this.maxHits = BRICK_TYPES[type].hits;
    this.hits = this.maxHits;
    this.isDestroyed = false;
    this.color = BRICK_TYPES[type].color;
    this.points = BRICK_TYPES[type].points;
  }

  draw() {
    if (this.isDestroyed) return;

    // Calculate color intensity based on hits remaining
    let color = this.color;
    if (this.hits < this.maxHits && this.maxHits !== Infinity) {
      const opacity = this.hits / this.maxHits;
      color =
        this.color +
        Math.floor(opacity * 100)
          .toString(16)
          .padStart(2, "0");
    }

    ctx.fillStyle = color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Add gradient effect
    const gradient = ctx.createLinearGradient(
      this.x,
      this.y,
      this.x,
      this.y + this.height
    );
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, this.color);
    ctx.fillStyle = gradient;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Add border
    ctx.strokeStyle = "#2C3E50";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Draw hit counter for multi-hit bricks
    if (this.maxHits > 1 && this.maxHits !== Infinity) {
      ctx.fillStyle = "#2C3E50";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        this.hits,
        this.x + this.width / 2,
        this.y + this.height / 2
      );
    }
  }

  hit(impactSide = "center") {
    if (this.maxHits === Infinity) return false;

    this.hits--;
    if (this.hits <= 0) {
      this.isDestroyed = true;
      gameState.score += this.points;
      updateUI();
      playBrickBreakSound(impactSide);
      return true;
    }
    playBrickHitSound();
    return false;
  }
}

// Create bricks from level pattern
function createBricksFromPattern(pattern) {
  bricks = [];
  for (let row = 0; row < pattern.length; row++) {
    for (let col = 0; col < pattern[row].length; col++) {
      const type = pattern[row][col];
      if (type !== 0) {
        const x = BRICK_OFFSET_LEFT + col * (BRICK_WIDTH + BRICK_PADDING);
        const y = BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING);
        bricks.push(new Brick(x, y, type));
      }
    }
  }
}

// Load level
function loadLevel(levelIndex) {
  if (levelIndex >= LEVELS.length) {
    // Game completed!
    gameState.isGameOver = true;
    showGameOver(true);
    return;
  }

  gameState.currentLevel = levelIndex;
  createBricksFromPattern(LEVELS[levelIndex].pattern);
  ball.reset();
  updateUI();
}

// Collision Detection
function checkBallPaddleCollision() {
  if (
    ball.y + ball.radius >= paddle.y &&
    ball.x >= paddle.x &&
    ball.x <= paddle.x + paddle.width &&
    ball.dy > 0
  ) {
    // Calculate hit position on paddle (-1 to 1)
    const hitPos =
      (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);

    // Adjust ball angle based on hit position
    ball.dx = hitPos * 5;
    ball.dy = -Math.abs(ball.dy);

    // Ensure minimum vertical speed
    if (Math.abs(ball.dy) < 2) {
      ball.dy = ball.dy > 0 ? 2 : -2;
    }

    // Play paddle hit sound
    playPaddleSound();
  }
}

function checkBallBrickCollision() {
  for (let brick of bricks) {
    if (brick.isDestroyed) continue;

    if (
      ball.x + ball.radius > brick.x &&
      ball.x - ball.radius < brick.x + brick.width &&
      ball.y + ball.radius > brick.y &&
      ball.y - ball.radius < brick.y + brick.height
    ) {
      // Determine collision side before hitting brick
      const ballCenterX = ball.x;
      const ballCenterY = ball.y;
      const brickCenterX = brick.x + brick.width / 2;
      const brickCenterY = brick.y + brick.height / 2;

      const deltaX = ballCenterX - brickCenterX;
      const deltaY = ballCenterY - brickCenterY;

      // Determine which side was hit
      let impactSide = "center";
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        impactSide = deltaX > 0 ? "right" : "left";
      } else {
        impactSide = deltaY > 0 ? "bottom" : "top";
      }

      // Check if brick was destroyed
      const wasDestroyed = brick.hit(impactSide);

      // Create particles if brick was destroyed
      if (wasDestroyed) {
        createParticles(ballCenterX, ballCenterY, brick.color, impactSide);
      }

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        ball.dx = -ball.dx;
      } else {
        ball.dy = -ball.dy;
      }

      break;
    }
  }
}

function checkBallWallCollision() {
  // Left and right walls
  if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= CANVAS_WIDTH) {
    ball.dx = -ball.dx;
    playWallSound();
  }

  // Top wall
  if (ball.y - ball.radius <= 0) {
    ball.dy = -ball.dy;
    playWallSound();
  }

  // Bottom wall (lose life)
  if (ball.y - ball.radius >= CANVAS_HEIGHT) {
    gameState.lives--;
    updateUI();

    if (gameState.lives <= 0) {
      gameState.isGameOver = true;
      showGameOver(false);
    } else {
      ball.reset();
    }
  }
}

// Check if level is complete
function isLevelComplete() {
  return bricks.every(
    (brick) => brick.isDestroyed || brick.maxHits === Infinity
  );
}

// Update UI
function updateUI() {
  document.getElementById("score").textContent = gameState.score;
  document.getElementById("lives").textContent = gameState.lives;
  document.getElementById("level").textContent = gameState.currentLevel + 1;
}

// Draw functions
function clearCanvas() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawBricks() {
  for (let brick of bricks) {
    brick.draw();
  }
}

function drawUI() {
  // Draw level name
  ctx.fillStyle = "#FFF";
  ctx.font = "bold 20px Arial";
  ctx.textAlign = "center";
  ctx.fillText(LEVELS[gameState.currentLevel].name, CANVAS_WIDTH / 2, 30);
}

// Game Loop
function gameLoop() {
  if (gameState.isPaused || gameState.isGameOver) return;

  clearCanvas();

  // Update
  ball.update();
  updateParticles();

  // Only check collisions when ball is not stuck to paddle
  if (!gameState.ballStuckToPaddle) {
    checkBallWallCollision();
    checkBallPaddleCollision();
    checkBallBrickCollision();
  }

  // Check level complete
  if (isLevelComplete()) {
    gameState.isLevelComplete = true;
    showLevelComplete();
    return;
  }

  // Draw
  drawBricks();
  drawParticles();
  paddle.draw();
  ball.draw();
  drawUI();

  if (gameState.isRunning) {
    requestAnimationFrame(gameLoop);
  }
}

// Modal functions
function showGameOver(victory) {
  gameState.isRunning = false;
  const modal = document.getElementById("gameOverModal");
  const finalScore = document.getElementById("finalScore");
  const title = modal.querySelector("h2");

  if (victory) {
    title.textContent = "🎉 Congratulations! You Won! 🎉";
  } else {
    title.textContent = "Game Over!";
  }

  finalScore.textContent = gameState.score;
  modal.classList.remove("hidden");
}

function showLevelComplete() {
  gameState.isRunning = false;
  const modal = document.getElementById("levelCompleteModal");
  const levelScore = document.getElementById("levelScore");
  levelScore.textContent = gameState.score;
  modal.classList.remove("hidden");
}

function hideModals() {
  document.getElementById("gameOverModal").classList.add("hidden");
  document.getElementById("levelCompleteModal").classList.add("hidden");
}

// Game control functions
function startGame() {
  hideModals();
  gameState = {
    score: 0,
    lives: 3,
    currentLevel: 0,
    isPaused: false,
    isGameOver: false,
    isLevelComplete: false,
    isRunning: true,
    ballStuckToPaddle: true,
  };

  loadLevel(0);
  updateUI();

  document.getElementById("startBtn").disabled = true;
  document.getElementById("pauseBtn").disabled = false;

  gameLoop();
}

function pauseGame() {
  gameState.isPaused = !gameState.isPaused;
  const pauseBtn = document.getElementById("pauseBtn");

  if (gameState.isPaused) {
    pauseBtn.textContent = "Resume";
  } else {
    pauseBtn.textContent = "Pause";
    gameLoop();
  }
}

function restartGame() {
  startGame();
}

function nextLevel() {
  hideModals();
  gameState.isLevelComplete = false;
  loadLevel(gameState.currentLevel + 1);
  gameState.isRunning = true;
  gameLoop();
}

// Event Listeners
canvas.addEventListener("mousemove", (e) => {
  if (!gameState.isRunning) return;

  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  paddle.update(mouseX);
});

canvas.addEventListener("click", (e) => {
  if (!gameState.isRunning) return;

  if (gameState.ballStuckToPaddle) {
    ball.launch();
  }
});

// Keyboard controls
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && gameState.isRunning) {
    e.preventDefault();
    pauseGame();
  }
});

// Button event listeners
document.getElementById("startBtn").addEventListener("click", startGame);
document.getElementById("pauseBtn").addEventListener("click", pauseGame);
document.getElementById("restartBtn").addEventListener("click", restartGame);
document
  .getElementById("restartFromGameOver")
  .addEventListener("click", restartGame);
document.getElementById("nextLevelBtn").addEventListener("click", nextLevel);

// Initialize
updateUI();
clearCanvas();
paddle.draw();
ball.draw();

// Draw welcome message
ctx.fillStyle = "#FFF";
ctx.font = "bold 30px Arial";
ctx.textAlign = "center";
ctx.fillText(
  'Click "Start Game" to Begin!',
  CANVAS_WIDTH / 2,
  CANVAS_HEIGHT / 2
);
