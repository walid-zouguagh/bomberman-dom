# Bomberman DOM 💣

A fully functional **Bomberman** game built entirely with **vanilla JavaScript**, **HTML**, and **CSS** — no frameworks, no external libraries. Pure DOM manipulation for a classic retro experience!

Play it directly in your browser. Challenge a friend on the same keyboard or survive against simple AI enemies.

## Features

- Classic Bomberman gameplay mechanics
- Grid-based movement with smooth controls
- Bomb placement and chain explosions with fire propagation
- Destructible soft walls and indestructible blocks
- Power-ups: increased bomb range, extra bombs, speed boost, etc.
- Enemy AI with basic movement and avoidance
- Local multiplayer (4 players) or single-player mode
- Retro pixel-art style created with CSS and DOM elements
- Sound effects (if implemented in the repo)
- Completely client-side — works offline after loading

## Controls

### Player (White Bomberman)
- **Move**: Arrow Keys (↑ ↓ ← →)
- **Place Bomb**: `Spacebar`

**Goal**: Trap and eliminate opponents with explosions while collecting power-ups and avoiding your own bombs!

## How to Run Locally

This is a static project — no build tools required.

1. Clone the repository:
   ```bash
   git clone https://github.com/walid-zouguagh/bomberman-dom.git

2. Enter the folder:
    Bash
    cd bomberman-dom

1. Open index.html in your browser:
    . Double-click the file, or
    . Drag it into a browser window, or
    . Right-click → "Open with" → your browser

The game starts immediately!

## Technologies Used

    . HTML5
    . CSS3 (layout, animations, pixel-art styling)
    . Vanilla JavaScript (ES6+) — pure DOM API, no dependencies

## Project Structure
    bomberman-dom/
    ├── index.html              # Entry point
    ├── css/
    │   └── style.css           # All styling and animations
    ├── js/
    │   ├── main.js             # Game initialization and loop
    │   ├── player.js           # Player controls and logic
    │   ├── bomb.js             # Bomb placement and explosion handling
    │   ├── map.js              # Level generation and tile management
    │   ├── enemy.js            # Enemy AI (if present)
    │   └── utils.js            # Helper functions (if present)
    ├── assets/                 # Images, icons, sounds (if any)
    └── README.md               # This file

## Contributing

Contributions are very welcome! Ideas and improvements:
    . New power-ups or enemy types
    . Better AI behavior
    . Additional levels/maps
    . Mobile/touch support
    . Bug fixes and performance optimizations
    . Code refactoring

### How to contribute:

    1. Fork the repository
    2. Create a feature branch
    3. Commit your changes
    4. Open a Pull Request

## License
    This project is licensed under the MIT License — see the LICENSE file for details.
    Feel free to use, modify, and share!

### Have fun bombing! 💥
    Made with ❤️ By 
    walid zouguagh
    ayoub draoui
    Anouar Boutamgharine
    Zakaria bessadou