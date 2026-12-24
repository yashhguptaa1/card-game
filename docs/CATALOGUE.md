# Complete reference catalogue (9.4)

Open **Browse catalogue** in Match setup. Search by name, reference ID, old ID, group or ability. Combine faction, category, row, ability, expansion and status filters. Open an entry for rules, group and quantity. Status distinguishes collectible, token, playable and reference-only entries. The separate deck builder still offers only the existing playable cards.

## Data and trust boundary

The normalized view in `packages/cards/catalogue.ts` imports the existing 16-field master export in `reference/catalogue.json` on demand. It exposes numeric strengths and quantities, Boolean Hero flags, original ability labels, parsed ability lists, groups, rows and expansion. No inference from display names. Raw rule text, art descriptions and source links remain in the export. Source metadata is not a claim of verified mechanics.

All 185 definitions are distinct. There are 150 collectible unit definitions (205 copies), 22 leaders, four specials, five weather definitions and four zero-copy tokens. The 181 collectible definitions include leaders. Two transformed Vildkaarl records and the summoned Hemdall and Bovine Defense Force are tokens. The six faction totals are Northern Realms 30, Nilfgaardian Empire 34, Scoia'tael 28, Monsters 40, Skellige 29 and Neutral 24.

Only 29 deck cards and two leaders have live counterparts. The 154 other entries are reference-only. The raw records stay inert. Existing deck limits are independent of workbook quantities. Never construct game cards from the reference view. The existing engine validates against its own trusted definitions. Version 1 saved lists still contain ordered legacy IDs. No rewrite is required.

Faction profiles list leader IDs and passive keys for Northern Realms and Monsters. Three future passives are pending. Neutral has no leader or passive. Leader metadata uses the reference ID as its effect key and preserves the original target link. No new effect handlers ship in this milestone.

## Source audit

Run from the project root in PowerShell with the original archive outside the repository.

```powershell
.\scripts\verify-catalogue.ps1 -Kit "$HOME\Downloads\gwent_image_downloader_kit.zip"
```

The script reads the supplied inline-string master worksheet and JSON directly from the archive. It checks the expected second-sheet layout and compares the 16 fields by ID against both the kit manifest and the checked-in export. It does not execute the downloader. A changed workbook layout requires review.

- 185 distinct IDs in each source after skipping TOTALS. No duplicate IDs, missing columns, required blanks, unmatched IDs or filename mismatches.
- The manifest uses the literal string `nan` for 65 primary abilities where the workbook explicitly says `None`. Retain the workbook value. Only accept this exception when the matching source cell says None. Empty optional secondary and group markers normalize to absent. Hero booleans correspond to Yes and No.
- All 2,960 values per comparison agree after normalization. No unresolved definition conflicts between these sources. This checks consistency only. See [rules audit](RULES_AUDIT.md) for gameplay uncertainty.

## Private art separation

The supplied Python script constructs `cards/<card_id>.png` from the manifest ID. That ID equals workbook Card_ID and application referenceId. Its default mode saves original bytes under a PNG suffix without transcoding. Optional WebP conversion writes `<card_id>.webp` and updates the output manifest. The resulting filenames collide with deployable portraits.

Keep the kit, output directory, logs and archive outside the repository and Vercel project. Do not follow the kit README's public-directory example. No script was executed and no external artwork was fetched. Only existing linked entries render the project's local art, with the existing fallback. Unlinked entries use category marks. See [local artwork](CARD_ARTWORK.md).

## Capability matrix

Counts reflect linked definitions using each label. A partial label may have a working handler for only a subset of entries. A shared label does not enable a new combination, leader, group, token or faction. Secondary combinations contribute to each named label. Unsupported means no linked definition uses that label. The same coverage is available in the catalogue.

| Ability | Linked | Total | Coverage |
|---|---:|---:|---|
| Agile | 1 | 11 | Partial |
| Berserker | 0 | 2 | Unsupported |
| Commander's Horn | 1 | 3 | Partial |
| Decoy | 1 | 1 | Linked |
| Global Scorch | 1 | 2 | Partial |
| Hero | 2 | 25 | Partial |
| Leader: Cancel Leader | 0 | 1 | Unsupported |
| Leader: Clear Weather | 0 | 1 | Unsupported |
| Leader: Close Horn | 0 | 1 | Unsupported |
| Leader: Double Spies | 0 | 1 | Unsupported |
| Leader: Extra Card | 0 | 1 | Unsupported |
| Leader: Graveyard to Hand | 0 | 1 | Unsupported |
| Leader: Halve Weather | 0 | 1 | Unsupported |
| Leader: Optimize Agile | 0 | 1 | Unsupported |
| Leader: Peek Hand | 0 | 1 | Unsupported |
| Leader: Play Fog | 0 | 1 | Unsupported |
| Leader: Play Frost | 0 | 1 | Unsupported |
| Leader: Play Rain | 0 | 1 | Unsupported |
| Leader: Play Weather | 1 | 1 | Linked |
| Leader: Random Medics | 0 | 1 | Unsupported |
| Leader: Ranged Horn | 0 | 1 | Unsupported |
| Leader: Scorch Close | 0 | 1 | Unsupported |
| Leader: Scorch Ranged | 0 | 1 | Unsupported |
| Leader: Scorch Siege | 0 | 1 | Unsupported |
| Leader: Shuffle Graveyards | 0 | 1 | Unsupported |
| Leader: Siege Horn | 1 | 1 | Linked |
| Leader: Steal Graveyard | 0 | 1 | Unsupported |
| Leader: Tutor Card | 0 | 1 | Unsupported |
| Mardroeme | 0 | 2 | Unsupported |
| Medic | 1 | 7 | Partial |
| Morale Boost | 1 | 7 | Partial |
| Muster (Shield Maidens) | 0 | 1 | Unsupported |
| Muster | 1 | 18 | Partial |
| None | 14 | 65 | Partial |
| Row Scorch (Close) | 0 | 1 | Unsupported |
| Row Scorch (Ranged) | 0 | 1 | Unsupported |
| Row Scorch (Siege) | 0 | 1 | Unsupported |
| Spy | 1 | 7 | Partial |
| Summon Avenger | 0 | 2 | Unsupported |
| Summoned Token | 0 | 2 | Unsupported |
| Tight Bond | 1 | 11 | Partial |
| Transformed Token | 0 | 2 | Unsupported |
| Weather: Clear | 1 | 1 | Linked |
| Weather: Fog | 1 | 1 | Linked |
| Weather: Frost | 1 | 1 | Linked |
| Weather: Rain | 1 | 1 | Linked |
| Weather: Skellige Storm | 0 | 1 | Unsupported |

## Legacy mappings

Canonical bindings are in `packages/cards/names.json`. The runtime exposes both directions and tests the links against the source export.

| Legacy ID | Catalogue ID | Name |
|---|---|---|
| solenne | nr_foltest_the_siegemaster | Foltest: The Siegemaster |
| iona | nr_vernon_roche | Vernon Roche |
| eira | nr_ves | Ves |
| mira | nr_yarpen_zigrin | Yarpen Zigrin |
| sora | nr_dethmold | Dethmold |
| nami | nr_catapult | Catapult |
| senna | nr_ballista | Ballista |
| nyra | nr_trebuchet | Trebuchet |
| yuna | nr_dun_banner_medic | Dun Banner Medic |
| kiri | nr_kaedweni_siege_expert | Kaedweni Siege Expert |
| luma | nr_thaler | Thaler |
| cinder | mo_eredin_king_of_the_wild_hunt | Eredin: King of the Wild Hunt |
| vela | mo_imlerith | Imlerith |
| tala | mo_fiend | Fiend |
| vera | mo_werewolf | Werewolf |
| kora | mo_arachas | Arachas |
| rhea | mo_botchling | Botchling |
| lyra | mo_grave_hag | Grave Hag |
| fia | mo_wyvern | Wyvern |
| juno | mo_earth_elemental | Earth Elemental |
| zuri | mo_ice_giant | Ice Giant |
| asha | mo_harpy | Harpy |
| iris | neu_vesemir | Vesemir |
| wren | neu_zoltan_chivay | Zoltan Chivay |
| horn | neu_commanders_horn | Commander's Horn |
| decoy | neu_decoy | Decoy |
| scorch | neu_scorch | Scorch |
| frost | neu_biting_frost | Biting Frost |
| fog | neu_impenetrable_fog | Impenetrable Fog |
| rain | neu_torrential_rain | Torrential Rain |
| clear | neu_clear_weather | Clear Weather |
