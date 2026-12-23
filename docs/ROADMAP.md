# Roadmap

## 1. Playable local prototype
Set up the workspace, implement card definitions and a tested rules engine,
then connect a responsive React battlefield and basic computer opponent.
Include two starter decks, scoring, passing, 60-second turns, results and restart.
Acceptance is a complete match on a phone-sized browser viewport.

## 2. Cards and decks
Add a deck builder, validation, factions, rarity and abilities incrementally.
Test each ability and its interactions. Review balance through seeded games.

## 3. Progression
Add accounts, persistent collections, rewards, currency and crafting. Unlock
all cards in development builds. Define economy rules before enabling progression.

## 4. Private multiplayer
Add invite-code rooms, server-authoritative actions, server deadlines,
reconnection and match results. Test with two independent browser sessions.

## 5. Administration
Add authenticated admin tools for card content, balance and settings.
Audit privileged changes and validate content before publishing.

## 6. Advanced AI
Improve the bot with heuristics, then experiment with search and simulation.
Explore self-play and reinforcement learning optionally. Compare against a
fixed baseline and track win rates and decision time.

## 7. Later release work
Evaluate PWA installation, accessibility, additional multiplayer modes,
hosting, content rights and monetization. Ads and paid card packs remain
uncommitted. Review fairness and applicable requirements before launch.

## Implementation status, 2026-12-23

Phase 1 complete. Vitest passed six tests and the strict TypeScript and Vite build passed. Playwright verified a full match with a card play and passes, restart and timeout in Edge at 375 by 812 with touch enabled. Physical device testing remains open. See README.md for commands. Phase 2 and online services remain deferred.
