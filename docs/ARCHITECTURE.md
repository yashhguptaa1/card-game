# Architecture

Retain the existing React, TypeScript, Vite, cards, bot and game-engine
workspace. Migrate incrementally from the current two-row prototype.

## Boundaries
- cards: trusted catalogue, stable IDs, faction, type, base power, eligible
  rows, ability definitions, copy limits and replaceable asset references.
- game-engine: deterministic state transitions, legal actions, effect
  resolution, derived scores, turn deadlines and round outcomes.
- bot: receive a player-visible state and legal actions. Evaluate score,
  remaining cards, wins, ability value and pass decisions.
- web: render player views, card selection, row/target choices, mulligan,
  previews, countdown and round feedback.
- Later server: authoritative validation, hidden information, deadlines,
  reconnection and private rooms. Add Fastify and WebSockets when needed.
- Later persistence: PostgreSQL and Prisma for accounts, decks and inventory.

## Testing
Use Vitest with seeded simulations and injected time. Cover each ability
and interactions with heroes, weather, passing and round cleanup. Use
Playwright for phone portrait, keyboard controls, target selection, timer
expiry and restart. Validate deck IDs and limits against trusted catalogue
entries. Run npm test, npm run build and npm run e2e where available.
