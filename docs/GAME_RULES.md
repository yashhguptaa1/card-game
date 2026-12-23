# Game rules

## Agreed direction
Use Gwent-inspired card battles with factions, neutral cards, unit and special
cards, rounds, passing and a 60-second turn limit. On expiry, the player passes.
Support starter and custom decks. Exact mechanics can evolve.

## Proposed prototype defaults
These are implementation assumptions for a playable first version. Review
after playtesting and record changes in DECISIONS.md.

- Two players alternate taking one action: play a legal card or pass.
- Each player starts with 10 cards drawn from a shuffled deck. Keep unplayed
  cards between rounds. Start the next round by drawing up to 3 cards if available.
- Use a best-of-three-rounds match. A player wins a round by having the higher
  total when both have passed. A tied round gives each player one round win.
  End when a player has two round wins. If both reach two together, declare a draw.
- Passing ends that player's actions for the round. The other player may
  continue playing or pass. A player with no legal actions passes automatically.
- Each unit contributes its power to its row. Initially use two rows and
  simple unit cards. Add special effects incrementally after core tests pass.
- The turn clock starts when the active player can act. At 60 seconds,
  record a pass once. Pause or reset it when the match ends. Use an injectable
  clock in tests. The bot may act immediately.
- Start each new round with the previous round's loser. Alternate the starting
  player after a tie. Select the first match starter with a seeded random source.
- Clear board cards at round end. Track discard and remaining deck explicitly.

## Deck construction
The discussed target is at least 22 units, at most 10 specials, one faction
plus shared neutrals and per-card copy limits. Proposed prototype validation
uses these constraints with predefined legal starter decks. Define a maximum
deck size and draw rules before custom deck balancing. Avoid tying gameplay
power automatically to rarity.

## Rarity and abilities
Four tiers are planned. Initial suggested copy limits are common up to 3,
rare 2–3, epic 1–2 and legendary 1. Store explicit per-card limits to resolve
exceptions. Candidate abilities include Tight Bond, Muster, Spy, Medic,
Morale, weather, Horn, Decoy and Scorch. Heroes and leaders need explicit
interaction rules before implementation. Defer complex effects until tested.

## Open questions
Confirm the number of rows, draw economy, deck size cap, tie handling, leader
rules and exact ability interactions after the first playtest. Define how
effects target and resolve before adding them to multiplayer.
