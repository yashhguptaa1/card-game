# Game Gwent

## 9.9 acceptance

Use the [manual checklist](docs/MANUAL_ACCEPTANCE.md) for deck recipes, phone testing and bug reports. All deck definitions now use the unlocked copy pool in [Catalogue](docs/CATALOGUE.md). Old legal lists keep their IDs. Review any version-one replacement warning before saving. The first save over a version-one library keeps its original JSON under game-gwent.decks.before-9.9 on that origin. Preview and production storage are separate.


## Single-player audit (9.8)

Run `npm ci` and `npm run dev` from the repository root. Choose a starter or save a custom list in Deck builder. To try transformations, load the Skellige starter and add Young Berserker, Ermion, Mardroeme and Skellige Storm. Select your saved list in Match setup. Storage is local to each browser origin.

All 181 collectible entries are selectable. Four tokens appear only through play. See [catalogue exceptions](docs/CATALOGUE.md) and [provisional rules](docs/RULES_AUDIT.md). For the paired CPU benchmark run `npx vitest run packages/game-engine/audit.test.ts --disableConsoleIntercept`. The browser suite uses Microsoft Edge.


Local single-player card game. Use Node 24 LTS and npm. This checkout was verified with Node 26.13.1 and npm 12.2.3.

From the repository root run `npm ci` and then `npm run dev`. Open the URL Vite prints, normally http://localhost:5173. In Windows PowerShell use npm.cmd if script execution is disabled.

Play Northern Realms against Monsters, reverse the pairing or choose a mirror match. Tap a card to inspect it and use Replace or Undo to choose up to two swaps. Confirm starts the match. Save cards for later rounds because hands carry over with draws only from explicit effects and faction bonuses. Swipe the hand horizontally and tap a unit to inspect its strength, then choose Play to place it in its indicated row. Pass to save cards for later rounds. Passing lasts until the round ends. The diamonds count round wins. First to two wins. Ties award both a win. Restart or reload for a fresh deal.

- `npm test` runs Vitest including 80 seeded bot matches.
- `npm run build` checks strict TypeScript and builds apps/web/dist.
- `npm run e2e` uses installed Microsoft Edge and starts Vite on port 5173. Stop any development server using that port first.

See docs/GAME_RULES.md and docs/DECISIONS.md for prototype rules and assumptions.

In Match setup, select a starter or saved deck for each side. Each deck selects its faction and eligible leader. Deal cards opens the mulligan. To create a deck, open Deck builder, edit a starter or clear its cards, enter a name and save. Load a saved deck to rename it with Save changes, save a copy under another name, or delete it. Saves belong to the current browser and site. Restart deals the same matchup again. Setup returns to deck selection.

## CPU difficulty
Choose Easy, Normal (default) or Hard in Match setup before dealing. Easy takes the first legal card and uses simple passing rules. Normal considers match pressure, remaining cards, effects and faction rewards. Hard also evaluates possible opponent responses. Restart repeats the selected matchup and difficulty.

Run npm test -- --reporter=verbose --silent=false to print the paired comparison against the Milestone 7 CPU in packages/bot/baseline.ts. Each level plays both seats on seeds 40 through 119 across all four faction pairings. The regular suite also runs 80 seeded conservation matches.

| Level | Wins | Draws | Losses | Median ms | p95 ms | Max ms |
|---|---:|---:|---:|---:|---:|---:|
| Easy | 50 | 1 | 109 | 0.004 | 0.013 | 0.389 |
| Normal | 110 | 3 | 47 | 0.021 | 0.054 | 0.906 |
| Hard | 110 | 3 | 47 | 0.113 | 0.350 | 2.311 |

Local Node measurements include preparing the decision view. Rendering, mulligan time and the 700 ms CPU presentation delay are excluded. Device speed and test load affect timings. These results cover starter decks and a single baseline. The two strategic levels tied on aggregate wins.

The table above records the initial Milestone 8 comparison. See [the direct difficulty review](docs/DECISIONS.md#direct-difficulty-review) for the subsequent paired Hard versus Normal results and search bypass counts.

## Version 1 catalogue
Northern Realms and Monsters share Neutral cards. The battlefield uses Close Combat, Ranged and Siege. The [catalogue mapping](docs/CATALOGUE_MAPPING.md) compares playable values with the 185 text references imported from All Cards (Master). Existing save IDs and deck titles carry forward. Leader and card previews show the current house rules.
