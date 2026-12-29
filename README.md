# Kova — Mini Games Universe

A minimalist, quietly competitive universe of **11 fully playable handcrafted mini games**, built with **React 19**, **Vite**, **Tailwind CSS v4**, **Framer Motion**, **GSAP**, **Lucide React**, **Howler.js**, **Recharts**, and HTML5 **Canvas**.

## Brand Identity

Selected working name: **Kova** (configurable in `src/constants/brand.js`).

10 short, original one-word candidates explored:
`Kova`, `Veloa`, `Novra`, `Kivo`, `Prysm`, `Tactil`, `Ludis`, `Aven`, `Solen`, `Zenva`.

## Included Games (11 Complete Engines)

| # | Game | Category | Engine Highlights |
|---|---|---|---|
| 1 | **Memory Matrix** | Brain and IQ | Dynamic grids, sequence recall, lives, streaks, Pattern Flash power-up |
| 2 | **2048 Fusion** | Puzzle & Strategy | 4×4 & 5×5 boards, exact merge math, swipe/arrow support, Undo Move |
| 3 | **Reflex Rush** | Original / Reflex | Unpredictable signal timing, false decoy traps, millisecond stats |
| 4 | **Word Detective** | Word & Language | Curated themed vocabulary, duplicate-safe positional feedback, hints |
| 5 | **Precision Strike** | Arcade & Action | 60 FPS Canvas moving targets, combo multipliers, penalty nodes, slow-mo |
| 6 | **Trivia Arena** | Educational | 8 fact-checked categories, timer, streaks, explanations, 50/50 filter |
| 7 | **Micro Racer** | Sports & Racing | Smooth Canvas lane-dodger, escalating speed, stars, Bump Guard |
| 8 | **Tic-Tac-Toe Pro** | Classic Games | 4 distinct AI tiers culminating in unbeatable Minimax Expert |
| 9 | **Pattern Breaker** | Original / Logic | Number, polygon, color & rule-breaker puzzles with explanations |
| 10 | **Orbit Escape** | Original / Arcade | Orbital inner/outer timing arcade, energy orbs, near-miss bonuses |
| 11 | **Sudoku Mini** | Puzzle & Strategy | Backtracking generator, live conflict detection, pencil notes, undo/redo |

## Platform Systems

- **Unified Progression**: Level & XP curve, coin economy (rewards granted strictly on completed runs).
- **Transparent Power-Ups**: Optional boosts clearly record usage and apply a −8% ranked adjustment (raw vs adjusted always displayed).
- **Achievements**: 18 badges across 9 categories, duplicate-protected with progress bars.
- **Reward Store**: Permanent themes (`Warm Cream`, `Obsidian Night`, `Matcha Paper`, `Sunset Clay`, `Nord Ice`), background textures, celebration effects, and consumable power-ups.
- **Local Leaderboards & Statistics**: Real browser-stored personal bests, Recharts analytics, and filterable game history — zero fabricated global rankings.
- **Audio**: 19 synthesized `.wav` assets (1 ambient BGM loop + unique per-game SFX) managed cleanly by Howler.js.
- **Accessibility**: Reduced motion, high contrast, adjustable text size, keyboard navigation, and visible focus states.
- **Local Persistence**: Versioned `localStorage` repository with validation, corruption recovery, manual Save Progress, JSON export backup, and confirmed Reset. Ready to swap for Firebase/Supabase later.

## Setup & Scripts

```bash
# Install dependencies
npm install

# (Optional) Regenerate synthesized audio assets in public/sounds/
npm run sounds

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

## Architecture

- `src/games/<GameName>/engine.js` — pure game logic isolated from UI
- `src/games/<GameName>/<GameName>.jsx` — interactive React/Canvas presentation
- `src/services/` — centralized storage, audio, scoring, rewards, achievements, leaderboards, and analytics
- `src/constants/` — configurable brand, games catalog, store catalog, achievements, progression rules
- `src/data/` — curated vocabulary, trivia, and pattern puzzle datasets
- `src/pages/` — Welcome, Home, Explore, Game, Profile, Statistics, Achievements, Store, Leaderboards, History, Settings, About
