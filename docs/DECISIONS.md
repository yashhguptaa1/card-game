# Decisions

## 9.9 collection and save policy

This supersedes the 9.8 exceptions. Use the complete unlocked collection as the maximum for each deck definition. Starter counts are independent. Preserve the original Northern and Monsters slot order wherever legal. Keep one Healer and two War Longships in their starters even though three are allowed.

Loading never writes. For version one, reserve all legal original instances first. Replace only excess unit slots, preferring the revised starter substitutes and then unused units of the same faction in catalogue order. Report each substitution. No unknown IDs, tokens, mixed factions or previously excessive duplicate counts are repaired into playable decks. Skip unresolved invalid lists, including those with insufficient replacement capacity. Other legal decks remain available. The first save over version one preserves the raw library in game-gwent.decks.before-9.9 if absent. A failed backup blocks overwriting. New version-two lists use the same ordered IDs with strict validation. Older clients cannot read version two.

Paired rerun with the 9.8 methodology and updated lists completed 150 games and 3,621 turns. Easy vs Normal went 14/34/2, Normal vs Hard 24/26/0, Hard vs Easy 32/15/3 (wins/losses/draws). Hard previously split 25/25 against Normal. A two-game difference over 50 games is weak evidence. Local p95 choose times were 0.016, 0.156 and 1.145 ms for Easy, Normal and Hard. No CPU redesign or physical-phone benchmark.


## 9.8 compatibility and CPU evaluation

Keep existing deck limits separate from collectible quantities. A change could invalidate saved decks and starter lists. The exact 24 exceptions are pinned in audit.test.ts. A weather search acts on a definition ID, so duplicate physical copies share a choice and only one instance moves. Record notices after resolving automatic actions so they reflect the final state.

Paired expanded-deck benchmark, seeds 98000 through 98024. For each of 25 ordered faction pairs, play each difficulty pair twice with levels swapped across seats. Default leaders and strategic mulligans. Check the original collectible instance multiset after both confirmations and every turn. Replace hidden hand information and reverse pile order at opening to check decision stability. Independent strategy tests also vary hidden identities.

150 games completed in 3,755 turns. Results below are wins, losses and draws for the first difficulty.

| Pair | W | L | D |
|---|---:|---:|---:|
| Easy vs Normal | 19 | 29 | 2 |
| Normal vs Hard | 25 | 25 | 0 |
| Hard vs Easy | 31 | 17 | 2 |

Isolated local Vitest run, milliseconds per choose call, excluding rendering and the UI delay.

| Level | Calls | Mean | p95 | Max |
|---|---:|---:|---:|---:|
| Easy | 1239 | 0.007 | 0.016 | 0.256 |
| Normal | 1245 | 0.060 | 0.154 | 0.978 |
| Hard | 1271 | 0.545 | 1.362 | 3.365 |

No demonstrated Hard advantage over Normal here. Hard samples starter-based replies, which can miss custom-deck threats. The sample uses one seed per ordered pair, default leaders and finite expanded lists. Timing varies by host and does not measure physical mobile hardware.


## Confirmed by Yash
- Version 1 follows Witcher 3 Gwent closely, with three rows per player.
- Version 1 uses Witcher 3 character names as references. Version 2 uses
  original anime characters and artwork.
- Start with 10 cards and up to two mulligans. Keep remaining cards between
  rounds without automatic draws, except explicit effects.
- Fixed unit rows with Agile choices. Include all traditional abilities by
  Version 1 completion, row weather and Clear Weather, immune Heroes and
  once-per-match leaders.
- Plan four original factions and implement two first.
- Minimum 22 units, maximum 10 specials, faction and copy limits.
- Ties award both a round win. Passing ends participation for the round.
- 60-second turns in CPU and multiplayer matches, expiry counts as pass.
- Compact portrait board with tappable card previews.
- Strategic rule-based CPU. Single-player first, private multiplayer later.

## Assumptions and decisions to confirm
- Character names and original factions are combined in this plan. Confirm
  whether Witcher faction names are also wanted for Version 1.
- Card art and branding rights remain unresolved. Use replaceable placeholders
  during development and resolve rights before public release.
- Effect ordering, faction bonuses, exact card exceptions, maximum deck
  size and leader definitions need final playtest decisions.
- Landscape support is optional. Portrait compact layout is confirmed.
- No automatic round draws is a chosen house rule. Review any faction-specific
  exceptions individually.

Milestone 1 adopts winner-opens and alternates after ties. Two rows and the prototype round draws continue until milestones 2 and 3 respectively. Validate card definitions against a private starter catalogue. Announce turn status separately from the visual countdown.

Milestone 2 distributes existing units cyclically across Melee, Ranged and Siege while preserving IDs and powers. Placement is stored on played units. Multi-row units require an explicit eligible row. Inspection leaves the turn clock running.

Milestone 3 uses an untimed opening. The CPU replaces up to two weakest units of strength four or below. Selected slots receive replacements in ascending order before held cards return to a seeded shuffle. Identical copies may appear. Round transitions never draw. Future effects must request draws explicitly.

Milestone 4 derives strength per friendly row. Heroes use printed power. Other units gain one per other Morale source before multiplication by matching non-Hero group size including self. CPU evaluates each eligible placement by net score change and breaks row ties in catalogue order. Ordinary targeting excludes Heroes for future weather, Scorch and revival.

Milestone 5A adds one of each of seven neutral specials to each 24-unit deck. Played specials go to discard immediately except Decoy, which occupies the exchanged slot until cleanup. Horn can target an empty friendly row. Repeated weather consumes a card and keeps one effect. The CPU evaluates immediate net advantage on public boards and skips nonpositive moves, so it saves Decoy rather than planning a later replay.

Milestone 5B preserves each 31-card starter and assigns unique copy IDs at deck creation. Only Spies cross sides. Their original owner receives them on removal, including Decoy returns to hand. CPU evaluation values each extra hand card at four points, accounts for opposing strength, and models Muster using its own remaining cards sorted by ID. It uses public opposing rows and pass status. Future turns and combo potential are outside this heuristic.

## Milestone 6 house rules
Aurora draws one available card after an outright win only when another round follows. Ember retains one uniformly selected eligible unit after every nonfinal round including losses and ties. The match seed and completed round number determine selection. Only surviving Ember-owned non-Hero units on the Ember board qualify. Exclude Decoys and opposing Spies. Remove weather and Horn, discard other cards to their owners and derive fresh strength without replaying the retained unit. Neither bonus runs after the match ends.
The single leader per faction is preselected at opening confirmation. A usable leader counts as a legal action even with an empty hand. The CPU estimates retention from average printed strength and values draw opportunities and positive leader score swings. Its one-turn estimates are provisional.

## Milestone 7
Decks are named, versioned lists of catalogue IDs stored under game-gwent.decks in this browser. Invalid entries are skipped with feedback. Only legal lists can be saved. Loading resolves current definitions, and the engine validates both lists again before shuffling. Each match assigns IDs from side and list position. Faction comes from the non-neutral cards and controls leader eligibility and bonuses. Both sides can choose the same saved list. Each faction currently has one eligible leader.

The Version 1 character-name references still need a reviewed mapping and rights decisions. Catalogue display names, text symbols and artwork slots remain placeholders. Keep existing IDs stable when replacing display names. Development unlocks the complete catalogue.

## Milestone 8 strategy
Default Normal values the current score, match wins, hand advantage, card costs, Aurora draws and expected Ember retention. It can concede a costly deficit when ahead in rounds, take an efficient win after a pass and preserve strong recovery plays. It rewards early Spy draws and Medic reuse with Decoy. Easy uses the previous opening policy and simple legal plays.

The strategy receives public opposing fields, discard, leader status, wins, pass status and hand count. It receives its own remaining pool sorted by ID. Simulations use draw counts and group membership. Hard samples two possible opposing hands of up to four cards from the faction starter pool after subtracting visible copies. Sampling is deterministic by turn. It rescales the top six moves using one opposing reply per scenario. Each candidate list evaluates at most 64 choices, sampling at most 12 targets per distinct hand card. The engine enumerates legal revival paths first. The current two-Medic limit bounds this cost.

The search approximates unknown deck composition and immediate board changes. It can miss a longer combination or a discarded target outside the sample. Hard and Normal tied on wins in the paired comparison. Timings and methodology are in README.md.
## Direct difficulty review

Hard won 376, drew 23 and lost 401 against Normal. The original Hard at 9de05b0 scored 381/27/392 on the same deals. The revision changed decisions more often and improved a specific counterplay case, but its aggregate record was slightly worse. These results do not establish a Hard advantage.

The development comparison used seeds 200–219. The separate evaluation used 1000–1099, with every seed played twice for each ordered faction pair, swapping difficulty assignments. Scores below are Hard wins, draws and losses. Seats identify the deal, not the difficulty.

| Seat 0 | Seat 1 | W / D / L |
|---|---|---|
| Aurora | Aurora | 87 / 8 / 105 |
| Aurora | Ember | 95 / 7 / 98 |
| Ember | Aurora | 95 / 1 / 104 |
| Ember | Ember | 99 / 7 / 94 |

On every Hard turn the audit also asked Normal for an action from the same visible position. Hard differed on 1,145 of 11,112 turns (10.3%), all among 8,570 searched positions (13.4%). Original Hard differed on 477 of 11,115 turns (4.3%). Different actions change subsequent positions.

Of 2,542 turns skipping search, 1,689 followed an opponent pass (663 secured results, 353 immediate winning plays, 9 ties and 664 other choices). Another 468 had one candidate, 274 protected a lead and 111 conceded. No empty move lists occurred. Early Spies now compete with other moves on Hard. Normal retains the early Spy rule.

Hard considers newly scorched Medic targets and public leader counters. In the regression position, Frost gives Normal a temporary lead but Cinder clears it and leaves Normal eight behind. Hard plays Iona and leads by one after the same reply. The test checks the immediate response through the engine, not the final winner.

Search remains capped at six shortlisted actions, two hypothetical hands, one reply, 64 scored candidates per list and 12 targets per card. Hard selection took 0.401 ms at p95 and 3.816 ms maximum in the direct Node run, excluding view construction and UI delay. Physical phone timing remains unmeasured. Run npx vitest run packages/bot/review.test.ts --reporter=verbose --silent=false to repeat the direct audit.

## Milestone 9.1 naming
Northern Realms replaces Aurora and Monsters replaces Ember in Version 1. Both keep the existing faction bonuses. Neutral remains shared. The internal Melee identifier displays as Close Combat. Reserve Vanguard, Arcana and Sovereign for future Gwenime versions. Nilfgaardian Empire, Scoia'tael and Skellige are reference-only. These choices supersede earlier faction naming proposals.

The workbook supplies display names and reference metadata. Internal IDs continue to identify playable cards and leaders. Version 1 saves already store ordered IDs, so loading reuses the existing format without rewriting user data. The mapping table identifies provisional choices including Foltest and Eredin. The browser loads only the bindings. All reference records remain disabled as independent definitions.
