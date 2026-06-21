# Tic Tac Toe 🎮

**Live Demo:** [tic-tac-toe-game-by-asma.netlify.app/](https://tic-tac-toe-game-by-asma.netlify.app/)

Neon Blue Tic Tac Toe game where players challenge an AI opponent in an interactive and responsive gaming experience. Built with HTML, CSS, and JavaScript, it features a sleek neon-blue interface, smooth gameplay, and a modern design optimized for both desktop and mobile devices.

## ✨ Features

 - AI-powered computer opponent
 - Two difficulty levels: Easy (random moves) and Smart (unbeatable minimax AI)
 - Sound effects with On/Off toggle
 - Automatic winner and draw detection
 - Custom dropdown for picking difficulty, keyboard accessible
 - Win highlighting on the board
 - Responsive layout that scales down cleanly to phone size
 - Keyboard support: Tab to a cell and press Enter or Space to play it, press R to restart
 
## Tech Stack
 
* HTML5
* CSS3 
* JavaScript (ES6+)

## Project Structure
 
```
tic-tac-toe/
├── index.html   Markup and structure
├── style.css    All styling, theming and responsive rules
├── script.js    Game logic, AI and UI behavior
└── README.md
```

## How the AI Works
 
You always play X and move first. The computer plays O. 
**Easy mode** picks a random open cell every turn.
**Smart mode** uses minimax, a recursive algorithm that plays out every possible continuation of the game and picks the move that guarantees the best outcome. Because it evaluates the full game tree, it can never lose. The best you can do against it is force a draw.
 
## Browser Support
 
Works in any modern browser (Chrome, Firefox, Safari, Edge). The sound effects are loaded from external URLs, so you'll need an internet connection to hear them; the game itself works fully offline.
