# Tic-Tac-Toe Web Application

A modern, interactive, and responsive Tic-Tac-Toe web application featuring both **Player vs Player** and an unbeatable **Player vs AI** powered by the **Minimax Algorithm**. Built adhering to strict clean-code principles, semantic HTML5, CSS3 variables, and vanilla JavaScript (ES6+).

---

## 1. Project Overview

This project was built as part of **Internship Task 3: Frontend Web Development**. The objective was to design and implement a production-grade Tic-Tac-Toe game from scratch without external libraries or frameworks (no React, no Bootstrap, no external AI APIs).

The application emphasizes clean separation of concerns, defensive programming, state-driven UI updates, fluid responsive design, and web accessibility (WCAG AA).

---

## 2. Features

- 🎮 **Two Game Modes**: Single-player vs AI and local 2-Player mode.
- 🤖 **Unbeatable AI**: Implemented using the Minimax recursive game-theory algorithm.
- 📊 **Persistent Scoreboard**: Tracks Player X wins, Player O wins, and Draws across rounds.
- 🎨 **Modern Dark Slate UI**: High-contrast, polished typography, glowing accents, and smooth transitions.
- 🏆 **Winning Highlights**: Animated highlighting of the exact winning 3-cell combination.
- 🛡️ **Defensive State Handling**: Prevents double-clicking, overwriting filled cells, and input spam during AI calculation.
- ♿ **Full Accessibility (a11y)**: Semantic `<button>` grid cells, dynamic `aria-label` updates, `aria-live="polite"` status announcer, and full keyboard navigation.
- 📱 **100% Responsive**: Fits seamlessly across mobile screens (320px+), tablets, laptops, and 4K monitors.

---

## 3. Technologies Used

- **HTML5**: Semantic tags, WAI-ARIA roles, and accessibility attributes.
- **CSS3**: CSS Custom Properties (variables), CSS Grid, Flexbox, Keyframe Animations, and Media Queries.
- **Vanilla JavaScript (ES6+)**: Pure state-driven architecture, Minimax AI, DOM event listeners, and strict mode.

---

## 4. Game Modes

### 1. Player vs AI (`Player vs AI`) — Default
- **Human Player**: Plays as marker **`X`** (Cyan).
- **AI Opponent**: Plays as marker **`O`** (Rose).
- **Behavior**: The AI analyzes the board in real time and plays the mathematically optimal move.

### 2. Player vs Player (`Player vs Player`)
- **Two Players**: Play on the same physical device.
- **Turns**: Alternates automatically between **`X`** (Player 1) and **`O`** (Player 2).
- **Turn Indicator**: Dynamically informs whose turn it is.

---

## 5. AI & Minimax Algorithm Explanation

### What is the Minimax Algorithm?
Minimax is a classic decision-making algorithm from **Game Theory**. In a zero-sum, two-player game with perfect information like Tic-Tac-Toe, one player (the AI) tries to **maximize** its score, while the other player (the Human) tries to **minimize** the AI's score.

### How It Works in This Project:
1. **Tree Exploration**: When it is the AI's turn, Minimax simulates every legal move possible on the board.
2. **Terminal State Scoring**:
   - AI Win (`O`): Returns `+10 - depth` (giving higher preference to immediate wins).
   - Human Win (`X`): Returns `-10 + depth` (penalizing moves that let the player win).
   - Draw: Returns `0`.
3. **Backtracking**: After evaluating all downstream branches recursively, it picks the move index that guarantees the maximum possible score.

### Minimax Decision Tree (Simplified):
```text
                         [ Current Board ]
                           /     |     \
                      Move 1  Move 2  Move 3  (AI Maximizing)
                      /    \   /   \   /   \
                     X1    X2 X1   X2 X1   X2 (Human Minimizing)
                     |     |  |    |  |    |
                   +10    -10 0   +10 0   -10 (Terminal Scores)
```

Because Tic-Tac-Toe has only 9 cells (at most $9! = 362,880$ game states), the entire tree can be computed in a fraction of a millisecond directly inside the browser.

---

## 6. Project Structure

```
task3/
├── index.html     # Semantic HTML markup and accessibility tree
├── style.css      # Design tokens, CSS Grid, theme styling, animations
├── script.js      # Game state, Minimax algorithm, event controllers
└── README.md      # Comprehensive technical documentation
```

---

## 7. How to Run the Project

No build step, package manager, or server dependencies required.

### Method 1: Using VS Code Live Server (Recommended)
1. Open Visual Studio Code.
2. Open the `task3` folder (`File > Open Folder...`).
3. Install the **Live Server** extension by Ritwick Dey (if not installed).
4. Right-click `index.html` and select **"Open with Live Server"**.
5. The game will launch automatically at `http://127.0.0.1:5500`.

### Method 2: Direct Browser Launch
1. Navigate to the project directory in your file explorer.
2. Double-click `index.html` or drag-and-drop it into any modern web browser (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari).

---

## 8. How to Play

1. Select your preferred game mode using the top mode switch buttons (**Player vs AI** or **Player vs Player**).
2. Click any empty grid cell to place your mark (**X**).
3. The status banner displays whose turn it is.
4. Try to form a line of 3 marks horizontally, vertically, or diagonally.
5. If someone wins, the winning line is highlighted in glowing amber.
6. Click **Restart Game** to start a new round (scoreboard values are retained).
7. Click **Reset Score** to reset all win/draw counts back to 0.

---

## 9. Accessibility (a11y) Considerations

- **Keyboard Playable**: Every grid cell is a native `<button>` element navigable via `Tab` / `Shift+Tab` and activatable with `Enter` or `Space`.
- **Screen Reader Announcements**: Live region (`aria-live="polite"`) delivers status updates to assistive technologies without stealing focus.
- **Dynamic ARIA Labels**: Each cell announces its row, column, and current state (e.g. *"Row 2, Column 3, marked with X"*).
- **High Contrast**: Complies with WCAG AA standards (>4.5:1 text-to-background contrast ratio).
- **Focus Rings**: High-visibility focus indicators for keyboard-only users.
- **Reduced Motion Support**: Obeys user preferences for `@media (prefers-reduced-motion: reduce)`.

---

## 10. Responsive Design

The interface adapts smoothly to all viewport sizes:
- **Mobile (< 480px)**: Compact padding, stacked control buttons, scaled typography, touch-friendly 44px+ tap targets.
- **Tablet / Laptop (481px – 1024px)**: Balanced spacing with centered 380px square grid.
- **Desktop (1025px+)**: Crisp alignment with subtle elevation shadows.

---

## 11. Edge Cases Handled

- ✅ **Occupied Cell Clicks**: Ignored without mutating state or triggering duplicate turns.
- ✅ **Clicks After Game Over**: All remaining cells locked automatically upon win or draw.
- ✅ **Rapid Multi-clicks**: Guarded via `isAIThinking` flag while AI computes moves.
- ✅ **Mid-game Mode Switch**: Board cleanly reinitialized to prevent stale state crossover.
- ✅ **Isolated Score Reset**: Score counters reset independently without disrupting the ongoing round.
- ✅ **Pure Separation of Concerns**: Zero inline `onclick` handlers, zero inline `<style>` or `<script>` tags.

---

## 12. Future Improvements

- ⚙️ **Difficulty Selector**: Add Easy (Random), Medium (Heuristic), and Hard (Minimax) levels for the AI.
- 🎨 **Theme Switcher**: Add an alternate Light / Cyberpunk / Retro theme toggle.
- 💾 **Local Storage**: Persist tournament match history across browser refreshes.
- 🔊 **Sound Effects**: Add optional Web Audio API retro sound synthesizers for moves, wins, and draws.
