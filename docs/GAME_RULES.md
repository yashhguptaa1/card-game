# Version 1 game rules

## Agreed rules
- Two players, up to three rounds, first to two round wins.
- Each player has Melee, Ranged and Siege rows. Show row and total scores.
- Start with 10 cards and allow up to two opening replacements.
- Carry unplayed cards between rounds. No automatic round draws except
  explicit card or faction effects.
- Alternate actions. Passing ends participation for the round. The other
  player may continue until passing or exhausting their legal actions.
- Highest total wins the round. A tie grants both a round win. If both
  reach two wins simultaneously, record a drawn match.
- A turn lasts 60 seconds. Expiry passes for the active player in CPU and
  multiplayer games. Only the active turn may expire.
- Fixed-row units use their assigned row. Agile units choose an eligible row.
- Discard board cards at round end unless a specified effect says otherwise.
- Decks contain at least 22 units and at most 10 specials, plus faction and
  explicit per-card copy restrictions. Define a deck size cap before release.
- Choose a faction leader before the match. Its ability can be used once per match.

## Proposed details for implementation
These details are defaults for playtesting, subject to review.
- Shuffle with an injected seed. Set aside selected mulligan cards until
  replacements are drawn, then return them to the shuffled deck. Limit the
  opening replacement count to cards available.
- Resolve a mulligan before starting the first turn clock. Select the initial
  player using the seeded random source. The round winner starts the next
  round, alternating the starter after a tie.
- A turn consists of one card play, one leader activation, or a pass.
  Target and placement choices are part of the same action. Resolve all
  triggered effects before advancing the turn. Invalid actions do not
  mutate state or reset the clock.
- Use printed power as base strength. Derive effective strength from active
  effects, retaining base strength for recomputation. Clear weather and
  temporary row effects at round end.
- A player with no legal actions automatically passes. Handle empty decks
  without drawing nonexistent cards.
- Confirm exact tie, leader, targeting and effect interactions through tests
  before calling the rules release-ready.

## Card categories
Units have power, row eligibility, faction, rarity and optional abilities.
Heroes are units immune to ordinary effects. Specials resolve effects without
adding unit strength. Leaders are chosen separately from the deck.
See CARD_ABILITIES.md for the proposed effect rules.
