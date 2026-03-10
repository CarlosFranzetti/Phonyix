# Phoenix Arcade - Project Overview

A retro-style arcade space shooter ("Phoenix") built with modern web technologies. This project features a custom 2D canvas game engine integrated into a React application, complete with 8-bit sound effects, procedural pixel art, and CRT visual filters.

## Tech Stack

- **Framework:** React 18 (TypeScript)
- **Build Tool:** Vite
- **Styling:** Tailwind CSS + shadcn-ui
- **Game Engine:** Custom 2D Canvas API engine
- **Audio:** Web Audio API (procedural 8-bit sounds)
- **State Management:** React Hooks + TanStack Query
- **Testing:** Vitest + React Testing Library

## Project Structure

- `src/game/`: Core game logic and assets.
    - `engine.ts`: Game state management, physics, AI, and collision detection.
    - `sprites.ts`: Procedural drawing functions for all game entities (player, enemies, boss, bullets).
    - `audio.ts`: 8-bit sound synthesis using the Web Audio API.
- `src/components/`:
    - `PhoenixGame.tsx`: The primary bridge between the game engine and React. Handles canvas resizing, input events (touch/keyboard), and the `requestAnimationFrame` loop.
    - `ui/`: Reusable shadcn-ui components.
- `src/pages/`:
    - `Index.tsx`: Entry point for the game.
    - `NotFound.tsx`: 404 error page.
- `src/hooks/`: Custom hooks like `use-mobile.tsx` for responsive behavior.
- `src/lib/`: Utility functions (e.g., Tailwind CSS class merging).
- `src/test/`: Unit and integration tests.

## Game Features

- **Progressive Difficulty:** Multiple rounds and levels with increasing enemy speed and aggression.
- **Enemies:** Varied bird-like enemies with unique movement patterns and diving behaviors.
- **Boss Fight:** A multi-part "Mothership" in level 3 with destructible hull, arms, and a core.
- **Power-ups:** Shield (extra lives), Rapid Fire, and Spread Shot.
- **Aesthetics:** CRT scanlines, screen shake, damage flashes, and a starfield background.
- **Controls:** Supports both keyboard (Arrows + Space) and mobile touch (drag to move, tap to shoot).

## Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

### Testing
```bash
npm run test        # Run tests once
npm run test:watch  # Run tests in watch mode
```

### Linting
```bash
npm run lint
```

## Development Conventions

- **Separation of Concerns:** Keep game physics, AI, and rendering logic in `src/game/engine.ts`. Use `src/components/PhoenixGame.tsx` only for React-related lifecycle and input handling.
- **Type Safety:** Ensure all new game entities or state properties are added to the `GameState` interface in `src/game/engine.ts`.
- **UI:** Use shadcn-ui for any non-canvas UI elements (menus, settings, etc.).
- **Performance:** Be mindful of the 60fps target. Minimize allocations inside the `updateGame` and `renderGame` functions.
- **Testing:** Add tests for core engine logic in `src/test/` when adding new features.
