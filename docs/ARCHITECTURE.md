# Architecture

## Stack
- React and TypeScript for the player interface, Vite for development and builds.
- Responsive CSS for the initial interface. Tailwind and Motion are optional
  additions when useful for styling and animation.
- TypeScript packages for the deterministic game engine, card definitions,
  shared types and computer opponents.
- Vitest for engine tests, Playwright for browser flows.
- Node.js with Fastify and WebSockets for later online rooms and APIs.
- PostgreSQL with Prisma for later accounts, collections and persistent decks.
- Git for version control. Choose hosting when deployment is in scope.
- Consider a progressive web app after the responsive browser experience works.

## Proposed repository
```text
game-gwent/
  AGENTS.md
  docs/
  apps/web/
  apps/server/       # later
  apps/admin/        # later
  packages/game-engine/
  packages/cards/
  packages/bot/
  packages/shared/
```

Use a TypeScript workspace with a single package manager, such as npm
workspaces. Start only the packages needed for the first milestone. Record the
chosen Node LTS version and package manager in the README.

## Boundaries
The engine accepts a match state and an action, validates it and returns a new
state with events. Keep random seeds and time inputs explicit. UI components
render state and submit actions. Bots receive only information available to
their player and return legal actions. Card definitions carry stable IDs,
faction, rarity, power, type and ability identifiers.

For online games, the server owns state, deadlines, randomization and move
validation. Send each client only its permitted view of hidden information.
Persist match events or snapshots as needed. Reconnection must restore the
correct player view. Do not trust client scores or clocks.

## Testing
Test engine transitions and edge cases without a browser. Test the bot across
seeded matches. Add browser tests for playing, passing, timer expiry and restart.
Use fake timers and fixed seeds for reproducibility.

## Phase 1 layout

npm workspaces contain apps/web and packages/cards, packages/game-engine and packages/bot. Shared types live beside their definitions. The web app supplies seeds, timestamps and turn numbers. The engine returns state and events. The bot takes its hand, public score difference, opponent pass status and turn identity. Match state lives in memory only.
