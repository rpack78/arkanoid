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

function playFallingSound() {
  // Man falling down a well - descending pitch scream
  const startTime = audioContext.currentTime;
  const duration = 1.5; // Total fall duration

  // Create oscillator for the scream
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = "sawtooth"; // Harsh sound for scream

  // Start at lower pitch (scream) and descend rapidly
  oscillator.frequency.setValueAtTime(600, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(300, startTime + 0.3);
  oscillator.frequency.exponentialRampToValueAtTime(150, startTime + 0.6);
  oscillator.frequency.exponentialRampToValueAtTime(75, startTime + 1.0);
  oscillator.frequency.exponentialRampToValueAtTime(35, startTime + duration);

  // Volume fades out as falling away
  gainNode.gain.setValueAtTime(0.4, startTime);
  gainNode.gain.setValueAtTime(0.35, startTime + 0.3);
  gainNode.gain.exponentialRampToValueAtTime(0.15, startTime + 0.8);
  gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);

  // Add echo effect for the well
  setTimeout(() => {
    const echo = audioContext.createOscillator();
    const echoGain = audioContext.createGain();
    echo.connect(echoGain);
    echoGain.connect(audioContext.destination);
    echo.type = "sine";
    echo.frequency.value = 220;
    echoGain.gain.setValueAtTime(0.15, audioContext.currentTime);
    echoGain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.3
    );
    echo.start(audioContext.currentTime);
    echo.stop(audioContext.currentTime + 0.3);
  }, 400);
}

function playGameOverJingle() {
  // Sad descending melody - like a "wah wah wahhh"
  const startTime = audioContext.currentTime;

  // Helper function to play a note
  const playNote = (frequency, startOffset, duration, volume = 0.25) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.type = "triangle"; // Softer, sadder sound
    osc.frequency.value = frequency;

    gain.gain.setValueAtTime(volume, startTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      startTime + startOffset + duration
    );

    osc.start(startTime + startOffset);
    osc.stop(startTime + startOffset + duration);
  };

  // Sad descending melody: D - C - B♭ - A (in a lower octave)
  playNote(293.66, 0, 0.4); // D4
  playNote(261.63, 0.4, 0.4); // C4
  playNote(233.08, 0.8, 0.4); // B♭3
  playNote(220.0, 1.2, 0.8); // A3 (held longer for dramatic effect)
}

function playStartGameSong() {
  // Happy upbeat melody - about 3 seconds
  const startTime = audioContext.currentTime;

  // Helper function to play a note
  const playNote = (frequency, startOffset, duration, volume = 0.2) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    osc.connect(gain);
    gain.connect(audioContext.destination);

    osc.type = "square"; // Cheerful, video game-like sound
    osc.frequency.value = frequency;

    gain.gain.setValueAtTime(volume, startTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      startTime + startOffset + duration
    );

    osc.start(startTime + startOffset);
    osc.stop(startTime + startOffset + duration);
  };

  // Happy ascending melody: C - E - G - C (major chord arpeggio)
  // Then a cheerful flourish
  playNote(261.63, 0, 0.25); // C4
  playNote(329.63, 0.25, 0.25); // E4
  playNote(392.0, 0.5, 0.25); // G4
  playNote(523.25, 0.75, 0.4); // C5

  // Happy flourish
  playNote(659.25, 1.2, 0.2); // E5
  playNote(587.33, 1.4, 0.2); // D5
  playNote(523.25, 1.6, 0.2); // C5
  playNote(587.33, 1.8, 0.2); // D5
  playNote(659.25, 2.0, 0.3); // E5
  playNote(523.25, 2.3, 0.5); // C5 (final note)

  // Add harmony notes for richness
  playNote(392.0, 0.75, 0.4, 0.15); // G4 (harmony with C5)
  playNote(659.25, 2.3, 0.5, 0.15); // E5 (harmony with final C5)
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
const INITIAL_BALL_SPEED = 400;
const BRICK_OFFSET_TOP = 80;
const BRICK_OFFSET_LEFT = 10;

// Brick colors and properties
const BRICK_TYPES = {
  0: { hits: 0, color: null, points: 0 }, // Empty
  1: { hits: 1, color: "#3B7FD8", points: 50 }, // Blue
  2: { hits: 2, color: "#1CC9C9", points: 100 }, // Cyan
  3: { hits: 3, color: "#FFB93D", points: 150 }, // Orange/Yellow
  4: { hits: 1, color: "#FF6B4F", points: 75 }, // Coral/Orange-Red
  5: { hits: 2, color: "#E93B5A", points: 100 }, // Red
  6: { hits: 3, color: "#E766D8", points: 150 }, // Pink/Magenta
  7: { hits: Infinity, color: "#8A9299", points: 0 }, // Gray (indestructible)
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
  powerupsSpawned: 0,
  maxPowerupsPerLevel: 0,
  animationTime: 0,
  lastFrameTime: 0,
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
    const capWidth = 20;
    const middleWidth = this.width - capWidth * 2;
    const bevelSize = 3;

    // Left cap (blue)
    // Top highlight
    ctx.fillStyle = "#6BA8E8";
    ctx.fillRect(this.x, this.y, capWidth, bevelSize);

    // Main body
    const leftGradient = ctx.createLinearGradient(
      this.x,
      this.y + bevelSize,
      this.x,
      this.y + this.height - bevelSize
    );
    leftGradient.addColorStop(0, "#4A8FD8");
    leftGradient.addColorStop(1, "#3670B8");
    ctx.fillStyle = leftGradient;
    ctx.fillRect(
      this.x,
      this.y + bevelSize,
      capWidth,
      this.height - bevelSize * 2
    );

    // Bottom shadow
    ctx.fillStyle = "#2656A0";
    ctx.fillRect(this.x, this.y + this.height - bevelSize, capWidth, bevelSize);

    // Middle section (lighter gray/white)
    // Top highlight
    ctx.fillStyle = "#F5F5F5";
    ctx.fillRect(this.x + capWidth, this.y, middleWidth, bevelSize);

    // Main body with slight gradient
    const midGradient = ctx.createLinearGradient(
      this.x + capWidth,
      this.y + bevelSize,
      this.x + capWidth,
      this.y + this.height - bevelSize
    );
    midGradient.addColorStop(0, "#E8E8E8");
    midGradient.addColorStop(0.5, "#D0D0D0");
    midGradient.addColorStop(1, "#B8B8B8");
    ctx.fillStyle = midGradient;
    ctx.fillRect(
      this.x + capWidth,
      this.y + bevelSize,
      middleWidth,
      this.height - bevelSize * 2
    );

    // Bottom shadow
    ctx.fillStyle = "#A0A0A0";
    ctx.fillRect(
      this.x + capWidth,
      this.y + this.height - bevelSize,
      middleWidth,
      bevelSize
    );

    // Gold accent stripes on middle section
    ctx.fillStyle = "#FFD700";
    const stripeWidth = 3;
    const stripeSpacing = 8;
    ctx.fillRect(
      this.x + capWidth + stripeSpacing,
      this.y + bevelSize,
      stripeWidth,
      this.height - bevelSize * 2
    );
    ctx.fillRect(
      this.x + capWidth + middleWidth - stripeSpacing - stripeWidth,
      this.y + bevelSize,
      stripeWidth,
      this.height - bevelSize * 2
    );

    // Right cap (blue)
    // Top highlight
    ctx.fillStyle = "#6BA8E8";
    ctx.fillRect(this.x + this.width - capWidth, this.y, capWidth, bevelSize);

    // Main body
    const rightGradient = ctx.createLinearGradient(
      this.x + this.width - capWidth,
      this.y + bevelSize,
      this.x + this.width - capWidth,
      this.y + this.height - bevelSize
    );
    rightGradient.addColorStop(0, "#4A8FD8");
    rightGradient.addColorStop(1, "#3670B8");
    ctx.fillStyle = rightGradient;
    ctx.fillRect(
      this.x + this.width - capWidth,
      this.y + bevelSize,
      capWidth,
      this.height - bevelSize * 2
    );

    // Bottom shadow
    ctx.fillStyle = "#2656A0";
    ctx.fillRect(
      this.x + this.width - capWidth,
      this.y + this.height - bevelSize,
      capWidth,
      bevelSize
    );

    // Outer border
    ctx.strokeStyle = "#1A4080";
    ctx.lineWidth = 1;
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

  update: function (deltaTime) {
    if (gameState.ballStuckToPaddle) {
      // Keep ball centered on paddle
      this.x = paddle.x + paddle.width / 2;
      this.y = paddle.y - this.radius;
    } else {
      this.x += this.dx * deltaTime;
      this.y += this.dy * deltaTime;
    }
  },

  draw: function () {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    // Choose colors based on active powerups
    let color1, color2;

    if (activePowerups.superBall) {
      // Gold/yellow pulsating glow for super ball
      const pulse = Math.sin(gameState.animationTime * 0.1) * 0.3 + 0.7;
      const glowSize =
        this.radius + 3 + Math.sin(gameState.animationTime * 0.1) * 2;

      // Draw outer glow
      ctx.save();
      ctx.globalAlpha = 0.5 * pulse;
      const glowGradient = ctx.createRadialGradient(
        this.x,
        this.y,
        0,
        this.x,
        this.y,
        glowSize
      );
      glowGradient.addColorStop(0, "#FFD60A");
      glowGradient.addColorStop(1, "rgba(255, 214, 10, 0)");
      ctx.fillStyle = glowGradient;
      ctx.beginPath();
      ctx.arc(this.x, this.y, glowSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Ball itself
      color1 = "#FFED4E";
      color2 = "#FFD60A";
    } else if (activePowerups.stickyBall) {
      // Pink/magenta for sticky ball
      color1 = "#FF8DC7";
      color2 = "#F72585";
    } else {
      // Default colors
      color1 = "#FFE66D";
      color2 = "#FF6B6B";
    }

    const gradient = ctx.createRadialGradient(
      this.x,
      this.y,
      0,
      this.x,
      this.y,
      this.radius
    );
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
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
    // Launch at 65 degrees from horizontal (25 degrees from vertical)
    const angleInRadians = (65 * Math.PI) / 180;
    this.dx = INITIAL_BALL_SPEED * Math.cos(angleInRadians);
    this.dy = -INITIAL_BALL_SPEED * Math.sin(angleInRadians);
    gameState.ballStuckToPaddle = false;
  },
};

// Bricks Array
let bricks = [];

// Particles Array
let particles = [];

// Power-ups Array
let powerups = [];

// Power-up Types
const POWERUP_TYPES = {
  LONGER_PADDLE: { name: "Longer Paddle", color: "#00D9FF", duration: 15000 }, // Cyan
  SLOWER_BALL: { name: "Slower Ball", color: "#9D4EDD", duration: 10000 }, // Purple
  MULTI_BALL: { name: "Multi Ball", color: "#FF6B35", duration: null }, // Orange
  STICKY_BALL: { name: "Sticky Ball", color: "#F72585", duration: 20000 }, // Pink
  SUPER_BALL: { name: "Super Ball", color: "#FFD60A", duration: 8000 }, // Gold
};

// Active power-ups tracking
let activePowerups = {
  longerPaddle: false,
  slowerBall: false,
  stickyBall: false,
  superBall: false,
};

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

// PowerUp Class
class PowerUp {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.width = 30;
    this.height = 20;
    this.type = type;
    this.color = POWERUP_TYPES[type].color;
    this.name = POWERUP_TYPES[type].name;
    this.speed = 2;
    this.collected = false;
  }

  update() {
    this.y += this.speed;
  }

  draw() {
    // Draw power-up capsule
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Add gradient
    const gradient = ctx.createLinearGradient(
      this.x,
      this.y,
      this.x,
      this.y + this.height
    );
    gradient.addColorStop(0, this.color);
    gradient.addColorStop(1, this.color + "99");
    ctx.fillStyle = gradient;
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Draw border
    ctx.strokeStyle = "#FFF";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Draw letter indicator
    ctx.fillStyle = "#FFF";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const letter = this.name.charAt(0);
    ctx.fillText(letter, this.x + this.width / 2, this.y + this.height / 2);
  }

  isOffScreen() {
    return this.y > CANVAS_HEIGHT;
  }
}

// Spawn power-up from brick location
function spawnPowerUp(x, y) {
  // Check if we've reached max powerups for this level
  if (gameState.powerupsSpawned >= gameState.maxPowerupsPerLevel) {
    return;
  }

  // Limit to max 2 powerups falling at once
  if (powerups.length >= 2) {
    return;
  }

  // Random chance to spawn (about 30% when under limit)
  if (Math.random() < 0.3) {
    const types = Object.keys(POWERUP_TYPES);
    const randomType = types[Math.floor(Math.random() * types.length)];
    powerups.push(new PowerUp(x, y, randomType));
    gameState.powerupsSpawned++;
  }
}

// Update all power-ups
function updatePowerups() {
  for (let i = powerups.length - 1; i >= 0; i--) {
    powerups[i].update();

    // Check collision with paddle
    if (checkPowerupPaddleCollision(powerups[i])) {
      activatePowerup(powerups[i].type);
      powerups.splice(i, 1);
    } else if (powerups[i].isOffScreen()) {
      powerups.splice(i, 1);
    }
  }
}

// Draw all power-ups
function drawPowerups() {
  for (let powerup of powerups) {
    powerup.draw();
  }
}

// Check power-up collision with paddle
function checkPowerupPaddleCollision(powerup) {
  return (
    powerup.x + powerup.width > paddle.x &&
    powerup.x < paddle.x + paddle.width &&
    powerup.y + powerup.height > paddle.y &&
    powerup.y < paddle.y + paddle.height
  );
}

// Activate power-up effect
function activatePowerup(type) {
  switch (type) {
    case "LONGER_PADDLE":
      if (!activePowerups.longerPaddle) {
        activePowerups.longerPaddle = true;
        paddle.width = PADDLE_WIDTH * 1.5;
        setTimeout(() => {
          if (activePowerups.longerPaddle) {
            paddle.width = PADDLE_WIDTH;
            activePowerups.longerPaddle = false;
          }
        }, POWERUP_TYPES.LONGER_PADDLE.duration);
      }
      break;

    case "SLOWER_BALL":
      if (!activePowerups.slowerBall) {
        activePowerups.slowerBall = true;
        const speedReduction = 0.6;
        ball.dx *= speedReduction;
        ball.dy *= speedReduction;
        ball.speed *= speedReduction;
        setTimeout(() => {
          if (activePowerups.slowerBall) {
            ball.dx /= speedReduction;
            ball.dy /= speedReduction;
            ball.speed /= speedReduction;
            activePowerups.slowerBall = false;
          }
        }, POWERUP_TYPES.SLOWER_BALL.duration);
      }
      break;

    case "MULTI_BALL":
      // Create 2 additional balls
      createMultiBalls(2);
      break;

    case "STICKY_BALL":
      if (!activePowerups.stickyBall) {
        activePowerups.stickyBall = true;
        setTimeout(() => {
          activePowerups.stickyBall = false;
        }, POWERUP_TYPES.STICKY_BALL.duration);
      }
      break;

    case "SUPER_BALL":
      if (!activePowerups.superBall) {
        activePowerups.superBall = true;
        setTimeout(() => {
          activePowerups.superBall = false;
        }, POWERUP_TYPES.SUPER_BALL.duration);
      }
      break;
  }
}

// Additional balls array for multi-ball powerup
let extraBalls = [];

// Create multiple balls
function createMultiBalls(count) {
  for (let i = 0; i < count; i++) {
    const newBall = {
      x: ball.x,
      y: ball.y,
      dx: (Math.random() - 0.5) * 400,
      dy: -INITIAL_BALL_SPEED,
      radius: BALL_RADIUS,
      speed: INITIAL_BALL_SPEED,

      update: function (deltaTime) {
        this.x += this.dx * deltaTime;
        this.y += this.dy * deltaTime;
      },

      draw: function () {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

        // Match main ball's color based on powerups
        let color1, color2;

        if (activePowerups.superBall) {
          const pulse = Math.sin(gameState.animationTime * 0.1) * 0.3 + 0.7;
          const glowSize =
            this.radius + 3 + Math.sin(gameState.animationTime * 0.1) * 2;

          // Draw outer glow
          ctx.save();
          ctx.globalAlpha = 0.5 * pulse;
          const glowGradient = ctx.createRadialGradient(
            this.x,
            this.y,
            0,
            this.x,
            this.y,
            glowSize
          );
          glowGradient.addColorStop(0, "#FFD60A");
          glowGradient.addColorStop(1, "rgba(255, 214, 10, 0)");
          ctx.fillStyle = glowGradient;
          ctx.beginPath();
          ctx.arc(this.x, this.y, glowSize, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          color1 = "#FFED4E";
          color2 = "#FFD60A";
        } else if (activePowerups.stickyBall) {
          color1 = "#FF8DC7";
          color2 = "#F72585";
        } else {
          color1 = "#FFE66D";
          color2 = "#FF6B6B";
        }

        const gradient = ctx.createRadialGradient(
          this.x,
          this.y,
          0,
          this.x,
          this.y,
          this.radius
        );
        gradient.addColorStop(0, color1);
        gradient.addColorStop(1, color2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.closePath();
      },
    };
    extraBalls.push(newBall);
  }
}

// Update extra balls
function updateExtraBalls(deltaTime) {
  for (let i = extraBalls.length - 1; i >= 0; i--) {
    const ball = extraBalls[i];
    ball.update(deltaTime);

    // Check wall collisions
    if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= CANVAS_WIDTH) {
      ball.dx = -ball.dx;
      playWallSound();
    }
    if (ball.y - ball.radius <= 0) {
      ball.dy = -ball.dy;
      playWallSound();
    }

    // Check if ball fell off
    if (ball.y - ball.radius >= CANVAS_HEIGHT) {
      extraBalls.splice(i, 1);
      continue;
    }

    // Check paddle collision
    checkExtraBallPaddleCollision(ball);

    // Check brick collision
    checkExtraBallBrickCollision(ball);
  }
}

// Check extra ball paddle collision
function checkExtraBallPaddleCollision(ball) {
  if (
    ball.y + ball.radius >= paddle.y &&
    ball.x >= paddle.x &&
    ball.x <= paddle.x + paddle.width &&
    ball.dy > 0
  ) {
    const hitPos =
      (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
    ball.dx = hitPos * 5;
    ball.dy = -Math.abs(ball.dy);
    if (Math.abs(ball.dy) < 2) {
      ball.dy = ball.dy > 0 ? 2 : -2;
    }
    playPaddleSound();
  }
}

// Check extra ball brick collision
function checkExtraBallBrickCollision(ball) {
  for (let brick of bricks) {
    if (brick.isDestroyed) continue;

    if (
      ball.x + ball.radius > brick.x &&
      ball.x - ball.radius < brick.x + brick.width &&
      ball.y + ball.radius > brick.y &&
      ball.y - ball.radius < brick.y + brick.height
    ) {
      // Calculate overlap/penetration on each axis
      const overlapLeft = ball.x + ball.radius - brick.x;
      const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
      const overlapTop = ball.y + ball.radius - brick.y;
      const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);

      // Find minimum overlap to determine collision side
      const minOverlapX = Math.min(overlapLeft, overlapRight);
      const minOverlapY = Math.min(overlapTop, overlapBottom);

      const ballCenterX = ball.x;
      const ballCenterY = ball.y;
      const brickCenterX = brick.x + brick.width / 2;
      const brickCenterY = brick.y + brick.height / 2;
      const deltaX = ballCenterX - brickCenterX;
      const deltaY = ballCenterY - brickCenterY;

      let impactSide = "center";
      let bounceX = false;
      let bounceY = false;

      // Use penetration depth to determine bounce direction
      if (minOverlapX < minOverlapY) {
        // Horizontal collision (left or right side)
        bounceX = true;
        impactSide = deltaX > 0 ? "right" : "left";
      } else {
        // Vertical collision (top or bottom side)
        bounceY = true;
        impactSide = deltaY > 0 ? "bottom" : "top";
      }

      if (activePowerups.superBall && brick.maxHits !== Infinity) {
        // Super ball destroys brick instantly and passes through
        brick.isDestroyed = true;
        gameState.score += brick.points;
        updateUI();
        createParticles(ballCenterX, ballCenterY, brick.color, impactSide);
        playBrickBreakSound(impactSide);
        spawnPowerUp(brick.x + brick.width / 2 - 15, brick.y);
        // Ball passes through, no bounce - continue to check more bricks
        continue;
      } else {
        const wasDestroyed = brick.hit(impactSide);
        if (wasDestroyed) {
          createParticles(ballCenterX, ballCenterY, brick.color, impactSide);
          spawnPowerUp(brick.x + brick.width / 2 - 15, brick.y);
        }
      }

      // Normal ball bounces off brick
      if (bounceX) {
        ball.dx = -ball.dx;
      }
      if (bounceY) {
        ball.dy = -ball.dy;
      }

      break;
    }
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
    let baseColor = this.color;
    if (this.hits < this.maxHits && this.maxHits !== Infinity) {
      const opacity = this.hits / this.maxHits;
      baseColor =
        this.color +
        Math.floor(opacity * 100)
          .toString(16)
          .padStart(2, "0");
    }

    // Parse base color to create lighter and darker variants
    const r = parseInt(baseColor.slice(1, 3), 16);
    const g = parseInt(baseColor.slice(3, 5), 16);
    const b = parseInt(baseColor.slice(5, 7), 16);

    // Create lighter color for highlight (top-left light source)
    const lighten = (val) => Math.min(255, val + 80);
    const lightColor = `rgb(${lighten(r)}, ${lighten(g)}, ${lighten(b)})`;

    // Create darker color for shadow areas
    const darken = (val) => Math.max(0, val - 60);
    const darkColor = `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;

    // Very dark for deep shadow
    const veryDark = (val) => Math.max(0, val - 100);
    const veryDarkColor = `rgb(${veryDark(r)}, ${veryDark(g)}, ${veryDark(b)})`;

    const bevelSize = 4;

    // Draw beveled brick with trapezoid shapes for 3D effect

    // Top beveled edge (bright highlight)
    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + this.width, this.y);
    ctx.lineTo(this.x + this.width - bevelSize, this.y + bevelSize);
    ctx.lineTo(this.x + bevelSize, this.y + bevelSize);
    ctx.closePath();
    ctx.fill();

    // Left beveled edge (medium highlight)
    const semiLighten = (val) => Math.min(255, val + 40);
    const semiLightColor = `rgb(${semiLighten(r)}, ${semiLighten(
      g
    )}, ${semiLighten(b)})`;
    ctx.fillStyle = semiLightColor;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + bevelSize, this.y + bevelSize);
    ctx.lineTo(this.x + bevelSize, this.y + this.height - bevelSize);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.closePath();
    ctx.fill();

    // Center face (main color)
    ctx.fillStyle = baseColor;
    ctx.fillRect(
      this.x + bevelSize,
      this.y + bevelSize,
      this.width - bevelSize * 2,
      this.height - bevelSize * 2
    );

    // Right beveled edge (medium shadow)
    const semiDarken = (val) => Math.max(0, val - 30);
    const semiDarkColor = `rgb(${semiDarken(r)}, ${semiDarken(g)}, ${semiDarken(
      b
    )})`;
    ctx.fillStyle = semiDarkColor;
    ctx.beginPath();
    ctx.moveTo(this.x + this.width, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(
      this.x + this.width - bevelSize,
      this.y + this.height - bevelSize
    );
    ctx.lineTo(this.x + this.width - bevelSize, this.y + bevelSize);
    ctx.closePath();
    ctx.fill();

    // Bottom beveled edge (dark shadow)
    ctx.fillStyle = veryDarkColor;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + this.height);
    ctx.lineTo(this.x + bevelSize, this.y + this.height - bevelSize);
    ctx.lineTo(
      this.x + this.width - bevelSize,
      this.y + this.height - bevelSize
    );
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.closePath();
    ctx.fill();

    // Outer border for definition
    ctx.strokeStyle = veryDarkColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Draw hit counter for multi-hit bricks with better contrast
    if (this.maxHits > 1 && this.maxHits !== Infinity) {
      // Add text shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        this.hits,
        this.x + this.width / 2 + 1,
        this.y + this.height / 2 + 1
      );

      // Draw white text
      ctx.fillStyle = "#FFF";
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
  gameState.powerupsSpawned = 0;
  gameState.maxPowerupsPerLevel = Math.floor(Math.random() * 4) + 5; // 5-8 powerups
  createBricksFromPattern(LEVELS[levelIndex].pattern);
  ball.reset();
  powerups = []; // Clear any remaining powerups
  extraBalls = []; // Clear extra balls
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
    // Scale horizontal velocity based on where it hits (center = straight up, edges = more horizontal)
    const maxHorizontalInfluence = INITIAL_BALL_SPEED * 1.1;
    ball.dx = hitPos * maxHorizontalInfluence;
    ball.dy = -Math.abs(ball.dy);
    
    // Normalize to maintain consistent ball speed
    const currentSpeed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
    if (currentSpeed > 0) {
      const speedMultiplier = ball.speed / currentSpeed;
      ball.dx *= speedMultiplier;
      ball.dy *= speedMultiplier;
    }

    // Ensure minimum vertical speed
    const minVerticalSpeed = INITIAL_BALL_SPEED * 0.5;
    if (Math.abs(ball.dy) < minVerticalSpeed) {
      ball.dy = ball.dy > 0 ? minVerticalSpeed : -minVerticalSpeed;
    }

    // Play paddle hit sound
    playPaddleSound();

    // Sticky ball effect
    if (activePowerups.stickyBall && !gameState.ballStuckToPaddle) {
      gameState.ballStuckToPaddle = true;
    }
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
      // Calculate overlap/penetration on each axis
      const overlapLeft = ball.x + ball.radius - brick.x;
      const overlapRight = brick.x + brick.width - (ball.x - ball.radius);
      const overlapTop = ball.y + ball.radius - brick.y;
      const overlapBottom = brick.y + brick.height - (ball.y - ball.radius);

      // Find minimum overlap to determine collision side
      const minOverlapX = Math.min(overlapLeft, overlapRight);
      const minOverlapY = Math.min(overlapTop, overlapBottom);

      // Determine collision side more accurately
      const ballCenterX = ball.x;
      const ballCenterY = ball.y;
      const brickCenterX = brick.x + brick.width / 2;
      const brickCenterY = brick.y + brick.height / 2;
      const deltaX = ballCenterX - brickCenterX;
      const deltaY = ballCenterY - brickCenterY;

      let impactSide = "center";
      let bounceX = false;
      let bounceY = false;

      // Use penetration depth to determine bounce direction
      if (minOverlapX < minOverlapY) {
        // Horizontal collision (left or right side)
        bounceX = true;
        impactSide = deltaX > 0 ? "right" : "left";
      } else {
        // Vertical collision (top or bottom side)
        bounceY = true;
        impactSide = deltaY > 0 ? "bottom" : "top";
      }

      // Super ball effect - destroys bricks instantly (except indestructible)
      if (activePowerups.superBall && brick.maxHits !== Infinity) {
        brick.isDestroyed = true;
        gameState.score += brick.points;
        updateUI();
        createParticles(ballCenterX, ballCenterY, brick.color, impactSide);
        playBrickBreakSound(impactSide);
        spawnPowerUp(brick.x + brick.width / 2 - 15, brick.y);
        // Ball passes through, no bounce - continue to check more bricks
        continue;
      }

      // Check if brick was destroyed
      const wasDestroyed = brick.hit(impactSide);

      // Create particles and spawn powerup if brick was destroyed
      if (wasDestroyed) {
        createParticles(ballCenterX, ballCenterY, brick.color, impactSide);
        spawnPowerUp(brick.x + brick.width / 2 - 15, brick.y);
      }

      // Normal ball bounces off brick
      if (bounceX) {
        ball.dx = -ball.dx;
      }
      if (bounceY) {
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
    
    // Ensure minimum horizontal speed to prevent straight up/down
    const minSpeed = INITIAL_BALL_SPEED * 0.3;
    if (Math.abs(ball.dx) < minSpeed) {
      ball.dx = ball.dx > 0 ? minSpeed : -minSpeed;
    }
  }

  // Top wall
  if (ball.y - ball.radius <= 0) {
    ball.dy = -ball.dy;
    playWallSound();
    
    // Ensure minimum horizontal speed to prevent straight up/down
    const minSpeed = INITIAL_BALL_SPEED * 0.3;
    if (Math.abs(ball.dx) < minSpeed) {
      ball.dx = ball.dx > 0 ? minSpeed : -minSpeed;
    }
  }

  // Bottom wall (lose life)
  if (ball.y - ball.radius >= CANVAS_HEIGHT) {
    // Only lose a life if there are no extra balls still in play
    if (extraBalls.length === 0) {
      gameState.lives--;
      playFallingSound(); // Play falling down well sound
      updateUI();

      if (gameState.lives <= 0) {
        gameState.isGameOver = true;
        showGameOver(false);
      } else {
        ball.reset();
      }
    } else {
      // Just reset the main ball position without losing a life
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

  // Draw active powerups
  ctx.font = "12px Arial";
  ctx.textAlign = "left";
  let yOffset = 60;

  if (activePowerups.longerPaddle) {
    ctx.fillStyle = POWERUP_TYPES.LONGER_PADDLE.color;
    ctx.fillText("◆ Longer Paddle", 10, yOffset);
    yOffset += 20;
  }
  if (activePowerups.slowerBall) {
    ctx.fillStyle = POWERUP_TYPES.SLOWER_BALL.color;
    ctx.fillText("◆ Slower Ball", 10, yOffset);
    yOffset += 20;
  }
  if (activePowerups.stickyBall) {
    ctx.fillStyle = POWERUP_TYPES.STICKY_BALL.color;
    ctx.fillText("◆ Sticky Ball", 10, yOffset);
    yOffset += 20;
  }
  if (activePowerups.superBall) {
    ctx.fillStyle = POWERUP_TYPES.SUPER_BALL.color;
    ctx.fillText("◆ Super Ball", 10, yOffset);
    yOffset += 20;
  }
}

// Game Loop
function gameLoop(timestamp) {
  if (gameState.isPaused || gameState.isGameOver) return;

  // Calculate deltaTime in seconds
  if (!gameState.lastFrameTime) gameState.lastFrameTime = timestamp;
  const deltaTime = (timestamp - gameState.lastFrameTime) / 1000;
  gameState.lastFrameTime = timestamp;

  clearCanvas();

  // Update animation time for effects
  gameState.animationTime++;

  // Update
  ball.update(deltaTime);
  updateParticles();
  updatePowerups();
  updateExtraBalls(deltaTime);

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
  drawPowerups();
  paddle.draw();
  ball.draw();
  extraBalls.forEach((b) => b.draw());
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
    playGameOverJingle(); // Play sad jingle on defeat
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
  document.getElementById("levelSelectModal").classList.add("hidden");
}

// Game control functions
function startGame() {
  hideModals();
  playStartGameSong(); // Play happy startup song
  gameState = {
    score: 0,
    lives: 3,
    currentLevel: 0,
    isPaused: false,
    isGameOver: false,
    isLevelComplete: false,
    isRunning: true,
    ballStuckToPaddle: true,
    powerupsSpawned: 0,
    maxPowerupsPerLevel: 0,
    animationTime: 0,
  };

  // Reset paddle size
  paddle.width = PADDLE_WIDTH;

  // Reset all active powerups
  activePowerups = {
    longerPaddle: false,
    slowerBall: false,
    stickyBall: false,
    superBall: false,
  };

  // Clear extra balls
  extraBalls = [];

  // Load first level
  loadLevel(0);
  updateUI();
  gameLoop();
}

function startGameFromLevel(levelIndex) {
  hideModals();
  playStartGameSong(); // Play happy startup song
  gameState = {
    score: 0,
    lives: 3,
    currentLevel: levelIndex,
    isPaused: false,
    isGameOver: false,
    isLevelComplete: false,
    isRunning: true,
    ballStuckToPaddle: true,
    powerupsSpawned: 0,
    maxPowerupsPerLevel: 0,
    animationTime: 0,
  };

  // Reset paddle size
  paddle.width = PADDLE_WIDTH;

  // Reset all active powerups
  activePowerups = {
    longerPaddle: false,
    slowerBall: false,
    stickyBall: false,
    superBall: false,
  };

  // Clear powerups and extra balls
  powerups = [];
  extraBalls = [];

  loadLevel(levelIndex);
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

// Level Select Functions
function showLevelSelect() {
  const modal = document.getElementById("levelSelectModal");
  const grid = document.getElementById("levelGrid");

  // Clear existing buttons
  grid.innerHTML = "";

  // Create a button for each level
  LEVELS.forEach((level, index) => {
    const btn = document.createElement("button");
    btn.className = "level-btn";
    btn.innerHTML = `
      <div class="level-number">${index + 1}</div>
      <div class="level-name">${level.name.replace(
        "Level " + (index + 1) + " - ",
        ""
      )}</div>
    `;
    btn.addEventListener("click", () => {
      startGameFromLevel(index);
    });
    grid.appendChild(btn);
  });

  modal.classList.remove("hidden");
}

function hideLevelSelect() {
  document.getElementById("levelSelectModal").classList.add("hidden");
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
document
  .getElementById("levelSelectBtn")
  .addEventListener("click", showLevelSelect);
document
  .getElementById("closeLevelSelect")
  .addEventListener("click", hideLevelSelect);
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
