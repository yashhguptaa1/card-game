# Card abilities

The full traditional ability set is in Version 1 scope. The following
interaction details are proposed defaults for implementation and playtesting.

| Ability | Behavior |
|---|---|
| Agile | Choose one of the card's eligible rows before placement. |
| Tight Bond | Matching eligible units in the same row multiply their strength by the number of matching units. |
| Morale Boost | Add 1 to other eligible non-Hero units in the same row. |
| Muster | Play matching group cards from hand and deck into their assigned rows, then shuffle the deck. |
| Spy | Place on the opponent's eligible row and draw up to two cards from your deck. |
| Medic | Choose one eligible non-Hero unit from your discard and play it, resolving its ability. Skip revival if none exist. |
| Weather | Set affected non-Hero units in the matching row on both sides to base strength 1 while active. |
| Clear Weather | Remove active weather from all rows. |
| Commander's Horn | Double eligible non-Hero row strength. Limit to one Horn effect per row. |
| Scorch | Remove strongest eligible non-Hero units across the board, including ties. |
| Row Scorch | A card-specific effect targeting the strongest eligible units in a specified enemy row when its strength meets the card's threshold. |
| Decoy | Exchange the Decoy for an eligible non-Hero unit on your side, returning the unit to hand. |
| Hero | Immune to ordinary card effects, including weather, Horn, Scorch, Decoy and Medic. |
| Leader | Once-per-match faction ability with its own explicit targeting and resolution rules. |

## Resolution and open interactions
- Apply weather to base strength, then additive boosts, then Tight Bond and
  Horn multipliers as a proposed ordering. Test and review this ordering
  against intended classic behavior before freezing it.
- Exclude Heroes from ordinary effect targets and boosts. Explicit exceptions
  require a documented card rule.
- Resolve one action atomically, including choices and triggered abilities.
  Prevent duplicate card instances and recursive revival loops.
- Define group IDs for Muster and Tight Bond. Store unique instance IDs
  separately from catalogue IDs.
- Specify Scorch eligibility, thresholds, tie handling and any leader
  exceptions in card definitions. Review card-specific exceptions separately.
- Present selectable targets and explanations in the UI. Reject invalid targets
  without consuming the action. Define cancel behavior during selection.

Milestone 4 examples for Aurora: Sora chooses Melee or Ranged, Kiri boosts other Melee units, two Nami in Siege score 20, and Iona is a Hero. With two Morale sources in the same row each matching strength-5 unit would score (5 + 2) × 2 = 14.

Milestone 5A applies Frost to Melee, Fog to Ranged and Rain to Siege on both sides. Set ordinary base to 1, add other friendly Morale sources, multiply by matching Bond count, then double for one friendly Horn. Two bonded units with one Morale source under weather and Horn each score (1 + 1) × 2 × 2 = 8. Heroes retain printed power. Clear Weather removes all weather and preserves Horn. Scorch snapshots effective strengths before removing all strongest eligible ties. Decoy is a zero-point special and cannot itself be targeted. Round cleanup resets Horn and weather.

## Milestone 5B interactions

- Luma and Fia are Ranged Spies. The opposing row scores them with its active effects. Their owner draws zero to two available cards. Scorch and cleanup send them to the original discard. Decoy stays on the acting side and returns the Spy to its original hand.
- Yuna and Lyra are Medics. Choose a full revival path before playing. The path lists discard positions and rows, including Agile choices. Each eligible discard position can appear only once. Revival is required while eligible targets exist. Empty or ineligible piles allow a Medic alone. A revived Spy draws and a revived Muster summons as usual. Cancellation spends nothing and the deadline still applies.
- Nyra and Kora muster their own faction group. Move all matching copies from hand and deck into their fixed Siege row once, then shuffle the remaining pile with the match seed and turn. Summoned copies do not trigger another wave.
- The interface lists complete paths for the current two-Medic decks. Larger chains may need staged selection for future expanded decks.

## Milestone 6 leaders
Solenne (Aurora) activates the existing Horn effect on one friendly row containing an ordinary unit and lacking a Horn. The row doubles eligible strength through round end. A Horn card and Solenne share the same limit. Cinder (Ember) clears active weather on both sides and requires at least one active weather row. Each consumes one turn and becomes unavailable for the rest of the match. Passing blocks activation for the round. Cancelling spends nothing and targeting uses the current 60-second deadline.

## Milestone 7 catalogue
The builder searches display names and filters faction, rarity, eligible row and ability. Hero, standard units and each special are separately filterable. Both starter lists keep their existing abilities. Lists contain at least 22 units and at most 10 specials with one faction plus neutrals and printed copy limits. Leaders remain separate. In mirrors each player has independent leader usage and retention candidates. A Spy belongs to its original side even when both sides share a faction.
