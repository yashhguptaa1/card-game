# Version 1 roadmap

## 9.9 final single-player acceptance

The 24 copy differences are reconciled. Starter sizes remain unchanged. Automated checks cover the collection, matches, saved lists, browser layouts and CPU fairness. [Manual device acceptance](MANUAL_ACCEPTANCE.md) remains for review. Multiplayer remains postponed.


## 9.8 single-player audit

Ready for review. Verified 185 catalogue records, exercised each deck card, all 22 leader selections and all 25 ordered faction pairings. Repeated Storm copies now produce one leader choice. The action log includes forced passes and round completion. The browser suite includes a persisted custom Skellige match at 375 x 812 and complete games at 768 x 1024 and 1440 x 900. No multiplayer or account work is included. Remaining evidence gaps are in RULES_AUDIT.md.


## 9.7B transformations and Storm

All 185 records now have implementations, with 181 selectable entries and four runtime tokens. The existing starters remain unchanged. Use a custom deck to try the new cards. Multiplayer remains postponed.


## 9.7A unit coverage

9.7A enables 92 additional collectible units. The 147 supported units and 22 leaders cover all five factions and the shared pool. Transformation work including Ermion, both Berserkers, Mardroeme and two replacement tokens stays deferred to 9.7B. Skellige Storm is still unavailable. Multiplayer remains postponed.


The existing two-row unit prototype is a starting point. Complete each
milestone with tests and a playable result.

1. Stabilize the current engine, timer, bot and validation. Verify tests.
2. Migrate to Melee, Ranged and Siege rows. Add eligible-row placement,
   compact portrait rendering and card inspection.
3. Add starting mulligan and remove automatic round draws.
4. Add effect resolution, Heroes, Agile, Tight Bond and Morale Boost.
5. Add Muster, Spy, Medic, weather, Clear Weather, Horn, Scorch and Decoy.
6. Add leaders and two faction bonuses. Specify exceptions and test them.
7. Add deck builder, trusted validation and four-faction content plan.
8. Improve strategic bot decisions with abilities and card conservation.
9. Polish original UI assets and mobile accessibility. Test full matches.
10. Postponed. Start private multiplayer only after the complete Witcher 3-style single-player experience is ready.
11. Complete release testing and rights review. Plan progression and admin
    tools as separate product milestones.

Version 2 explores original anime characters, new battlefields and mechanics.
Advanced AI training remains optional and can follow the strategic bot.

Milestone 1 implemented. Next migrate the row model and legal placement actions, then connect the bot and portrait board and test keyboard/touch placement and card inspection.

Milestone 2 implemented. Both sides use three scored rows and touch-accessible previews. Milestone 3 covers the opening mulligan and round draws.

Milestone 3 implemented. Opening replacements precede timed play and hands carry over without round draws. Pending review.

Milestones 1�3 merged. Milestone 4 ready for review. Both decks now include Heroes, Agile, Tight Bond and Morale Boost.

Milestone 4 merged. Milestone 5A implements weather, clearing, Horn, global Scorch and Decoy for review. Milestone 5B covers Spy, Medic and Muster.

Milestone 5A merged. Milestone 5B adds Spy, Medic and Muster with ownership tracking, deterministic draws and mobile targeting. Pending review.

Milestone 5B merged. Milestone 6 implements Aurora and Ember leaders, once-per-match activation, faction bonuses and portrait controls. Pending review.

## Milestone 7 review
Milestone 6 merged. Milestone 7 adds local deck management, catalogue filters and independent deck choices for both sides. Aurora and Ember support all four pairings. Two future faction slots need original names, rosters, leaders, row distributions and independently tested bonus rules. Swarm and weather remain candidate themes.

## Milestone 8 review
Selectable CPU levels, strategic mulligans, public-information decisions and bounded reply search implemented. The README records the 480-game baseline comparison. Physical phone performance and broader custom-deck balance remain open for playtesting.

## Milestone 9.1 review
Version 1 display names and the complete text reference catalogue are mapped. Review docs/CATALOGUE_MAPPING.md before any balance changes. Future factions are Nilfgaardian Empire, Scoia'tael and Skellige. See the single-player milestones below.

## Single-player work before Milestone 10

- 9.1B through 9.1D cover unit corrections, leaders and interaction evidence. Provisional questions remain in [the audit](RULES_AUDIT.md).
- 9.2 adds local artwork and 9.3 adds original portraits.
- 9.4 adds the [complete catalogue](CATALOGUE.md), capability matrix, private-art boundary and source verification. The playable roster is unchanged.
- 9.5 makes all five factions playable with one leader each, Neutral support and 25 ordered faction matchups. See the rules audit for provisional interactions.
- 9.6 implements independent human and CPU selection for all 22 leaders, targeted actions and passive counters. See RULES_AUDIT.md for provisional interactions. Remaining units, tokens, special effects, deck legality, CPU balance and full mobile testing are still single-player work. Milestone 10 remains postponed.
