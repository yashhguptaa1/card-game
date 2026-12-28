# Card abilities

## 9.9 construction

The three-copy maxima for Siege Expert, Havekar Healer, War Longship, Horn, Decoy, Scorch and the four original weather cards apply independently of starter counts. Each owner can include up to ten special and weather cards combined. Extra copies do not stack identical weather or allow repeated Horn placement. Repeated Healers still require distinct discard targets. Older starter notes below describe previous releases.


## 9.8 search and round feedback

Eredin offers one choice per distinct weather card in the deck. Choosing Storm spends one copy even with three available. Its two rows resolve together. Automatic passes now distinguish an empty hand from a hand with no legal move. Round and match endings are included in the action history.


## 9.7B transformations and Storm

Mardroeme occupies one free friendly row slot until cleanup. Play it before or after deploying Berserkers. Ermion is an 8-point Ranged Hero who supplies that effect without spending the slot. Close Combat Berserker becomes a 14-point Vildkaarl with Morale Boost. Young Berserkers become 8-point Ranged Vildkaarls with Tight Bond. Forms use their own artwork IDs and retain the original instance. Skellige Storm applies weather to Ranged and Siege on both sides. Existing immunity, King Bran and clearing rules apply.


## 9.7A unit coverage

Hero immunity does not suppress outgoing Spy, Medic, Agile, Morale or Muster effects. Cerys calls bonded Shield Maidens. Darkness calls only Darkness. Gaunter calls Darkness. Arachas and Behemoth share a group across rows. Muster uses hand and deck only.

Schirru, Toad and Villentretenmerth use the enemy row threshold of 10. Clan Dimun Pirate checks both boards. Ties use one effective-strength snapshot before removals. Dandelion and Draig Bon-Dhu double other ordinary units in their row without stacking Horn multipliers. Cow and Kambi summon Bovine Defense Force and Hemdall respectively on destruction or cleanup before a continuing round.


## 9.6 leader selection

Choose independently for each seat after choosing decks. The original five defaults remain valid. Auto-pick evaluates the CPU deck. All 22 leaders have typed effects in packages/game-engine/leaders.ts. The faction split is 5 each for Northern Realms, Monsters, Nilfgaard and Scoia'tael, and 2 for Skellige.

Active abilities spend one turn once per match. A cancelled selection spends nothing and the clock continues. Weather searches select an available matching card. Horn needs an occupied eligible row without a Horn. Row Scorch requires 10 opposing points in the specified row. Clear needs active weather. Agile movement only improves strength. The exchange requires two distinct hand cards and one deck card. Retrieval takes a unit into hand without triggering deployment. Peek samples up to three cards privately. Crach returns both discards to their respective decks if either has cards.

Five automatic effects cover leader cancellation, an extra opening card, random revival, doubled Spy strength and weather resistance. These consume no turn. Faction bonuses resolve separately.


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
- Apply weather, Tight Bond, other Morale sources, then Horn. Heroes use printed strength.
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

Two Catapults with one Siege Expert score 35 before Horn and 70 after it. Heroes retain printed power. Clear Weather removes all weather and preserves Horn. Scorch snapshots effective strengths before removing all strongest eligible ties. Decoy is a zero-point special and cannot itself be targeted. Round cleanup resets Horn and weather.

## Milestone 5B interactions

- Thaler is a Siege Spy. The player who plays it draws up to two. Decoy transfers it to the acting hand. The player replaying it draws. Its receiving side gets the discard after Scorch or cleanup.
- Dun Banner Medic revives units. Choose a full revival path before playing. The path lists discard positions and rows, including Agile choices. Each eligible discard position can appear only once. Revival is required while eligible targets exist. Empty or ineligible piles allow a Medic alone. A revived Spy draws and a revived Muster summons as usual. Cancellation spends nothing and the deadline still applies.
- Arachas musters its group. Move all matching copies from hand and deck into their fixed Close Combat row once, then shuffle the remaining pile with the match seed and turn. Summoned copies do not trigger another wave.
- The interface lists complete paths for the current two-Medic decks. Larger chains may need staged selection for future expanded decks.

## Leaders in 9.1C

Foltest doubles eligible Siege units only and cannot stack with Horn. Eredin chooses one weather card from the remaining deck, including Clear Weather. Both consume a turn once per match. Cancelling keeps the timer running. See [evidence and limitations](RULES_AUDIT.md).

## Milestone 7 catalogue
The builder searches display names and filters faction, rarity, eligible row and ability. Hero, standard units and each special are separately filterable. Both starter lists keep their existing abilities. Lists contain at least 22 units and at most 10 specials with one faction plus neutrals and printed copy limits. Leaders remain separate. In mirrors each player has independent leader usage and retention candidates. Spy discard routing follows battlefield side in mirrors too.

## 9.1D timing and evidence

One action resolves all selected Medic revivals in sequence. Each revived unit triggers immediately. Muster pulls from hand and deck once and leaves discarded copies untouched. See the [interaction review](RULES_AUDIT.md) for unresolved prompts, shuffle behavior, combined scoring, retention and leader availability.

## 9.5 playable factions

Each new starter contains 20 faction units, Zoltan and Vesemir, and seven shared specials. New deck limits are explicit in packages/cards/rosters.ts. They use the workbook quantities except for one Havekar Healer and two War Longships. Existing starter limits remain unchanged for compatibility. Collection quantities remain separate.

| Faction | Passive | Leader |
|---|---|---|
| Northern Realms | Draw after a continuing win | Foltest doubles Siege |
| Monsters | Retain one eligible unit | Eredin plays deck weather |
| Nilfgaardian Empire | Win ties | Emhyr plays Rain from the deck |
| Scoia'tael | Choose first player | Francesca doubles Ranged |
| Skellige | Revive up to two units in round three | King Bran automatically halves weather-affected base strength, rounded up |

Active leaders consume one turn once per match. Passive Bran needs no action. See [rules audit](RULES_AUDIT.md) for mirror policies and provisional details.
