# 🎮 Arkanoid Brick Breaker Game

A modern, web-based implementation of the classic Arkanoid brick breaker game with beautiful graphics, smooth gameplay, and 10 challenging levels!

![Arkanoid Game](https://img.shields.io/badge/Game-Arkanoid-blue) ![HTML5](https://img.shields.io/badge/HTML5-Canvas-orange) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow) ![CSS3](https://img.shields.io/badge/CSS3-Styling-blue)

## 🌟 Features

- **Mouse-Controlled Paddle**: Smooth, responsive paddle control using your mouse
- **10 Unique Levels**: Progressive difficulty with creative brick patterns
- **Multiple Brick Types**:
  - 🔴 Red Bricks (1 hit, 50 points)
  - 🟡 Yellow Bricks (2 hits, 100 points)
  - 🟢 Green Bricks (3 hits, 150 points)
  - ⚪ Gray Bricks (indestructible)
- **Lives System**: 3 lives to complete all levels
- **Score Tracking**: Earn points for breaking bricks
- **Beautiful UI**: Modern gradient design with smooth animations
- **Responsive Controls**: Pause, restart, and navigate through levels
- **Physics-Based Gameplay**: Realistic ball bounce with angle variation based on paddle hit location

## 🎯 How to Play

1. **Start the Game**: Click the "Start Game" button
2. **Control the Paddle**: Move your mouse left and right to control the paddle
3. **Break the Bricks**: Bounce the ball off the paddle to hit and break bricks
4. **Complete Levels**: Clear all destructible bricks to advance to the next level
5. **Avoid Losing Lives**: Don't let the ball fall off the bottom of the screen!

### Controls

- **Mouse Movement**: Control paddle position
- **Space Bar**: Pause/Resume game
- **Start Button**: Begin new game
- **Pause Button**: Pause/Resume current game
- **Restart Button**: Restart from level 1

## 🚀 Getting Started

### Installation

1. Clone or download this repository
2. No installation required! Just open the `index.html` file in a modern web browser

### Running the Game

```bash
# Option 1: Simply double-click index.html

# Option 2: If you have Python installed, run a local server
python -m http.server 8000
# Then open http://localhost:8000 in your browser

# Option 3: If you have Node.js installed
npx serve
# Then open the provided URL in your browser
```

## 📁 Project Structure

```
arkanoid-game/
├── index.html      # Main HTML structure
├── styles.css      # Styling and animations
├── game.js         # Game engine and logic
├── levels.js       # Level definitions and patterns
└── README.md       # This file
```

## 🎨 Game Components

### Brick Types

| Type | Hits | Points | Color  | Description                      |
| ---- | ---- | ------ | ------ | -------------------------------- |
| 1    | 1    | 50     | Red    | Basic brick, breaks in one hit   |
| 2    | 2    | 100    | Yellow | Requires two hits to destroy     |
| 3    | 3    | 150    | Green  | Tough brick, needs three hits    |
| 4    | ∞    | 0      | Gray   | Indestructible, cannot be broken |

### Levels

1. **Warm Up** - Simple rows of red bricks
2. **Rainbow** - Colorful layers of different brick types
3. **Checkerboard** - Alternating pattern challenge
4. **The Wall** - Navigate through indestructible barriers
5. **Diamond** - Geometric pattern with tough center
6. **Fortress** - Break through the fortified structure
7. **Pyramid** - Classic pyramid formation
8. **Maze** - Navigate the intricate brick maze
9. **Target** - Concentric circles formation
10. **Final Challenge** - Ultimate test of skill

## 🛠️ Customization

### Creating New Levels

Edit `levels.js` to add new levels. Use the following format:

```javascript
{
    name: "Your Level Name",
    pattern: [
        [0, 1, 2, 3, 4, 3, 2, 1, 0, 0],
        [1, 2, 3, 4, 4, 4, 3, 2, 1, 0],
        // ... more rows
    ]
}
```

**Brick Type Values**:

- `0` = Empty space
- `1` = Red (1 hit)
- `2` = Yellow (2 hits)
- `3` = Green (3 hits)
- `4` = Gray (indestructible)

### Adjusting Game Settings

Modify constants in `game.js`:

```javascript
const CANVAS_WIDTH = 800; // Canvas width
const CANVAS_HEIGHT = 600; // Canvas height
const PADDLE_WIDTH = 100; // Paddle width
const BALL_RADIUS = 8; // Ball size
const INITIAL_BALL_SPEED = 4; // Starting ball speed
```

## 🎮 Game Mechanics

### Ball Physics

- Ball speed remains constant
- Angle changes based on paddle hit location:
  - Center hit: straighter angle
  - Edge hit: sharper angle
- Minimum vertical speed maintained for playability

### Collision Detection

- **Walls**: Ball bounces off top, left, and right walls
- **Paddle**: Ball bounces with angle variation
- **Bricks**: Ball bounces and reduces brick hits
- **Bottom**: Lose a life if ball exits bottom

### Scoring

- Red bricks: 50 points
- Yellow bricks: 100 points (50 per hit)
- Green bricks: 150 points (50 per hit)
- Gray bricks: Cannot be destroyed

## 🌐 Browser Compatibility

Works on all modern browsers:

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

Requires HTML5 Canvas support.

## 🎯 Tips for Success

1. **Aim Carefully**: Hit the ball with different parts of the paddle to control angle
2. **Stay Centered**: Keep the paddle near the center for better reaction time
3. **Plan Ahead**: Think about ball trajectory before making moves
4. **Watch Multi-Hit Bricks**: Keep track of how many hits remain on yellow/green bricks
5. **Use Walls**: Bounce off walls to reach difficult angles

## 🔧 Technical Details

- **Canvas Size**: 800x600 pixels
- **Frame Rate**: 60 FPS (using requestAnimationFrame)
- **No Dependencies**: Pure vanilla JavaScript, HTML5, and CSS3
- **Performance**: Optimized for smooth gameplay

## 📝 Future Enhancement Ideas

- 🎵 Sound effects and background music
- ⭐ Power-ups (wider paddle, slower ball, multi-ball, etc.)
- 💾 High score persistence (localStorage)
- 📊 Statistics tracking
- 🎨 Particle effects on brick destruction
- 🏆 Achievement system
- 📱 Touch controls for mobile devices
- 🎮 Difficulty settings (Easy/Normal/Hard)

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Development

Built with:

- HTML5 Canvas for rendering
- Vanilla JavaScript for game logic
- CSS3 for styling and animations
- No external libraries or frameworks

## 🎉 Have Fun!

Enjoy playing Arkanoid! Try to beat all 10 levels and achieve the highest score possible!

---

Made with ❤️ for classic arcade game enthusiasts
