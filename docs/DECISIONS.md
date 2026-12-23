# Decisions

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
