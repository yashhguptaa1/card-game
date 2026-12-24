# Version 1 catalogue mapping

Source: `reference/witcher3_gwent_complete_cards.xlsx`, sheet **All Cards (Master)**. The 185 unique records exclude the header and TOTALS. The export retains all 16 workbook fields including the original row terminology, expansion, ability text, links, art descriptions and future row proposals. Links are text only.

[Reference data](../reference/catalogue.json) keeps every workbook definition unavailable (`available: false`). A non-null `playableId` links a name to an existing slot. The 154 unlinked references stay outside the playable roster. [Name bindings](../packages/cards/names.json) supply the names and separate reference IDs of 29 existing cards and two leaders. Playable unit values are explicit in packages/cards/index.ts. The reference export stays outside the browser bundle.

## Display and persistence

Aurora becomes Northern Realms and Ember becomes Monsters. Neutral stays shared. Nilfgaardian Empire, Scoia'tael and Skellige are reference-only factions. Close Combat displays the internal Melee row. Ranged and Siege retain their labels. Vanguard, Arcana and Sovereign are reserved for a future Gwenime version.

Saved decks store ordered internal IDs and a user-defined title. The version 1 localStorage format and keys are unchanged. Names resolve at load. Earlier decision logs, recordings and test reports use the names current at the time.

## Historical comparison before 9.1B

Each comparison gives the pre-9.1B rule first and the workbook value second. CC means Close Combat. Counts compare the prototype copy limit with Copies_In_Game, which measures copies obtainable in the source game. Workbook availability and rarity do not change the prototype limits. Same-faction names were preferred, then matching roles, rows and strength. Rows marked for review are provisional aliases.

| Previous label | Stable ID | Display name | Workbook Card_ID | Review differences (live → workbook) |
|---|---|---|---|---|
| Mira | mira | Yarpen Zigrin | nr_yarpen_zigrin | Power 3 → 2, copies 3 → 1 |
| Sora | sora | Dethmold | nr_dethmold | Agile CC/Ranged → fixed Ranged without Agile, copies 3 → 1 |
| Nyra | nyra | Trebuchet | nr_trebuchet | Muster → standard, power 4 → 6, copies 3 → 2 |
| Kiri | kiri | Kaedweni Siege Expert | nr_kaedweni_siege_expert | CC → Siege, power 7 → 1, copies 2 → 3 |
| Luma | luma | Thaler | nr_thaler | Ranged → Siege, power 2 → 1, copies 2 → 1 |
| Nami | nami | Catapult | nr_catapult | Power 5 → 8 |
| Eira | eira | Ves | nr_ves | Power 8 → 5, copies 2 → 1 |
| Yuna | yuna | Dun Banner Medic | nr_dun_banner_medic | Ranged → Siege, power 4 → 5, copies 2 → 1 |
| Senna | senna | Ballista | nr_ballista | Copies 1 → 2 |
| Iona | iona | Vernon Roche | nr_vernon_roche | Hero power 9 → 10 |
| Rhea | rhea | Botchling | mo_botchling | Power 3 → 4, copies 3 → 1 |
| Asha | asha | Harpy | mo_harpy | Power 6 → 2, copies 3 → 1 |
| Kora | kora | Arachas | mo_arachas | Siege → CC. Live Muster groups only current copies |
| Tala | tala | Fiend | mo_fiend | Morale Boost → standard, power 7 → 6, copies 2 → 1 |
| Fia | fia | Wyvern | mo_wyvern | Spy → standard, copies 2 → 1 |
| Zuri | zuri | Ice Giant | mo_ice_giant | Tight Bond → standard, copies 2 → 1 |
| Vera | vera | Werewolf | mo_werewolf | Power 8 → 5, copies 2 → 1 |
| Lyra | lyra | Grave Hag | mo_grave_hag | Medic → standard, power 4 → 5, copies 2 → 1 |
| Juno | juno | Earth Elemental | mo_earth_elemental | Matches Siege, power 6 and one copy |
| Vela | vela | Imlerith | mo_imlerith | Hero power 9 → 10 |
| Wren | wren | Zoltan Chivay | neu_zoltan_chivay | Ranged → CC |
| Iris | iris | Vesemir | neu_vesemir | Siege → CC, power 7 → 6 |
| Biting Frost | frost | Biting Frost | neu_biting_frost | Special → Weather, copies 1 → 3 |
| Impenetrable Fog | fog | Impenetrable Fog | neu_impenetrable_fog | Special → Weather, copies 1 → 3 |
| Torrential Rain | rain | Torrential Rain | neu_torrential_rain | Special → Weather, copies 1 → 3 |
| Clear Weather | clear | Clear Weather | neu_clear_weather | Special → Weather, copies 1 → 3 |
| Commander's Horn | horn | Commander's Horn | neu_commanders_horn | Copies 1 → 3 |
| Scorch | scorch | Scorch | neu_scorch | Copies 1 → 3 |
| Decoy | decoy | Decoy | neu_decoy | Copies 1 → 3. Live Spy returns to original owner |
| Solenne | solenne | Foltest: The Siegemaster | nr_foltest_the_siegemaster | Horn on any occupied eligible friendly row → Siege only |
| Cinder | cinder | Eredin: King of the Wild Hunt | mo_eredin_king_of_the_wild_hunt | Clear active weather → choose weather from deck and play it |

## 9.1B current playable units

All 22 identities and previous deck limits remain. Version 1 decks resolve their ordered IDs through the updated catalogue on load without a storage rewrite. Deck composition stays legal but strength, placement and tactics change. Collectible copies below are workbook claims, independent of deck limits. No replacement IDs or new factions.

| ID | Name | Strength | Row | Ability | Workbook copies |
|---|---|---:|---|---|---:|
| iona | Vernon Roche | 10 | Close Combat | Hero | 1 |
| eira | Ves | 5 | Close Combat | None | 1 |
| mira | Yarpen Zigrin | 2 | Close Combat | None | 1 |
| sora | Dethmold | 6 | Ranged | None | 1 |
| nami | Catapult | 8 | Siege | Tight Bond | 2 |
| senna | Ballista | 6 | Siege | None | 2 |
| nyra | Trebuchet | 6 | Siege | None | 2 |
| yuna | Dun Banner Medic | 5 | Siege | Medic | 1 |
| kiri | Kaedweni Siege Expert | 1 | Siege | Morale Boost | 3 |
| luma | Thaler | 1 | Siege | Spy | 1 |
| vela | Imlerith | 10 | Close Combat | Hero | 1 |
| tala | Fiend | 6 | Close Combat | None | 1 |
| vera | Werewolf | 5 | Close Combat | None | 1 |
| kora | Arachas | 4 | Close Combat | Muster | 3 |
| rhea | Botchling | 4 | Close Combat | None | 1 |
| lyra | Grave Hag | 5 | Ranged | None | 1 |
| fia | Wyvern | 2 | Ranged | None | 1 |
| juno | Earth Elemental | 6 | Siege | None | 1 |
| zuri | Ice Giant | 5 | Siege | None | 1 |
| asha | Harpy | 2 | Agile (Close/Ranged) | Agile | 1 |
| iris | Vesemir | 6 | Close Combat | None | 1 |
| wren | Zoltan Chivay | 5 | Close Combat | None | 1 |

See [verification scope and exceptions](RULES_AUDIT.md). 9.1C aligns solenne with Siege-only doubling and cinder with choosing deck weather, including Clear Weather. IDs, roster and saved deck format are unchanged.
