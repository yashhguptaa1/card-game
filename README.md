# Game Gwent

Local single-player card game. Use Node 24 LTS and npm. This checkout was verified with Node 26.13.1 and npm 12.2.3.

From the repository root run `npm ci` and then `npm run dev`. Open the URL Vite prints, normally http://localhost:5173. In Windows PowerShell use npm.cmd if script execution is disabled.

Play Aurora against Ember. Tap a card to inspect it and use Replace or Undo to choose up to two swaps. Confirm starts the match. Save cards for later rounds because hands carry over without a refill. Swipe the hand horizontally and tap a unit to inspect its strength, then choose Play to place it in its indicated row. Pass to save cards for later rounds. Passing lasts until the round ends. The diamonds count round wins. First to two wins. Ties award both a win. Restart or reload for a fresh deal.

- `npm test` runs Vitest including 80 seeded bot matches.
- `npm run build` checks strict TypeScript and builds apps/web/dist.
- `npm run e2e` uses installed Microsoft Edge and starts Vite on port 5173. Stop any development server using that port first.

See docs/GAME_RULES.md and docs/DECISIONS.md for prototype rules and assumptions.

In Match setup, select a starter or saved deck for each side. Each deck selects its faction and eligible leader. Deal cards opens the mulligan. To create a deck, open Deck builder, edit a starter or clear its cards, enter a name and save. Load a saved deck to rename it with Save changes, save a copy under another name, or delete it. Saves belong to the current browser and site. Restart deals the same matchup again. Setup returns to deck selection.
