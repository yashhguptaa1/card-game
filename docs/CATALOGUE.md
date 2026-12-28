# Complete reference catalogue (9.9)

## 9.9 collection reconciliation

All 159 deck definitions now match workbook quantities. The 22 leaders and four runtime tokens are separate. [Prima's Complete Edition checklist](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/complete-card-checklist-chart) lists individual acquisition entries. U denotes the named unit rows in that chart. S denotes special sources. W denotes [Prima's weather section](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types), which lists three of each. The unlock-all model uses these quantities per deck. These are availability decisions, not evidence of a separate universal three-copy rule.

| Stable ID | Name | Old maximum | New maximum and workbook | Evidence |
|---|---|---:|---:|---|
| eira | Ves | 2 | 1 | U, 1 listed |
| mira | Yarpen Zigrin | 3 | 1 | U, 1 listed |
| sora | Dethmold | 3 | 1 | U, 1 listed |
| nyra | Trebuchet | 3 | 2 | U, 2 listed |
| yuna | Dun Banner Medic | 2 | 1 | U, 1 listed |
| kiri | Kaedweni Siege Expert | 2 | 3 | U, 3 listed |
| luma | Thaler | 2 | 1 | U, 1 listed |
| st_havekar_healer | Havekar Healer | 1 | 3 | U, 3 listed |
| tala | Fiend | 2 | 1 | U, 1 listed |
| vera | Werewolf | 2 | 1 | U, 1 listed |
| rhea | Botchling | 3 | 1 | U, 1 listed |
| lyra | Grave Hag | 2 | 1 | U, 1 listed |
| fia | Wyvern | 2 | 1 | U, 1 listed |
| juno | Earth Elemental | 2 | 1 | U, 1 listed |
| zuri | Ice Giant | 2 | 1 | U, 1 listed |
| asha | Harpy | 3 | 1 | U, 1 listed |
| sk_war_longship | War Longship | 2 | 3 | U, 3 listed |
| horn | Commander's Horn | 1 | 3 | S, four vendor listings. Three per workbook, provisional. |
| decoy | Decoy | 1 | 3 | S, three sources |
| scorch | Scorch | 1 | 3 | S, three sources |
| frost | Biting Frost | 1 | 3 | W, three each |
| fog | Impenetrable Fog | 1 | 3 | W, three each |
| rain | Torrential Rain | 1 | 3 | W, three each |
| clear | Clear Weather | 1 | 3 | W, three each |


Horn has four purchase listings in the checklist. Three simultaneous row slots do not establish a deck cap. We use the workbook value of three pending verification that a fourth copy can be held and included.

Open **Browse catalogue** in Match setup. Search by name, reference ID, old ID, group or ability. Combine faction, category, row, ability, expansion and status filters. Open an entry for rules, group and quantity. Status distinguishes collectibles, summons and transformations. The separate deck builder still offers only the existing playable cards.

## Data and trust boundary

The normalized view in `packages/cards/catalogue.ts` imports the existing 16-field master export in `reference/catalogue.json` on demand. It exposes numeric strengths and quantities, Boolean Hero flags, original ability labels, parsed ability lists, groups, rows and expansion. No inference from display names. Raw rule text, art descriptions and source links remain in the export. Source metadata is not a claim of verified mechanics.

All 185 definitions are distinct. There are 150 collectible unit definitions (205 copies), 22 leaders, four specials, five weather definitions and four zero-copy tokens. The 181 collectible definitions include leaders. Two transformed Vildkaarl records and the summoned Hemdall and Bovine Defense Force are tokens. The six faction totals are Northern Realms 30, Nilfgaardian Empire 34, Scoia'tael 28, Monsters 40, Skellige 29 and Neutral 24.

159 deck cards (150 units, four specials and five weather cards) plus 22 leaders yield 181 selectable entries. Two summon-only and two transformation-only tokens complete all 185 entries. None are unsupported. The raw records stay inert. The unlocked pool determines deck limits. Never construct game cards from the reference view. The existing engine validates against its own trusted definitions. See DECISIONS.md for version-one migration and backup.

All five faction profiles now expose a passive key and a list of catalogue leader IDs. Neutral remains shared. Existing IDs stay unchanged. For new cards the internal ID equals the reference ID. All 22 leaders are selectable. Missing portraits use faction artwork. Northern Realms has 25 units, Nilfgaard 29, Scoia'tael 23, Monsters 35, Skellige 23 and Neutral 15. Starter quantities may be below the limit.

## Source audit

9.7A compared the master sheet with all 185 JSON records across 16 source fields. No mismatches were found. This checks transcription, not independent verification of Wild Hunt behavior.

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

Keep the kit, output directory, logs and archive outside the repository and Vercel project. Do not follow the kit README's public-directory example. No script was executed and no external artwork was fetched. All entries use local artwork with faction or card fallbacks. See [local artwork](CARD_ARTWORK.md).

## Capability matrix

Counts include runtime token handlers and linked definitions using each label. A partial label may have a working handler for only a subset of entries. A shared label does not enable a new combination, leader, group, token or faction. Secondary combinations contribute to each named label. Unsupported means no linked definition uses that label. The same coverage is available in the catalogue.

| Ability | Linked | Total | Coverage |
|---|---:|---:|---|
| Agile | 11 | 11 | Linked |
| Berserker | 2 | 2 | Linked |
| Commander's Horn | 3 | 3 | Linked |
| Decoy | 1 | 1 | Linked |
| Global Scorch | 2 | 2 | Linked |
| Hero | 25 | 25 | Linked |
| Leader: Cancel Leader | 1 | 1 | Linked |
| Leader: Clear Weather | 1 | 1 | Linked |
| Leader: Close Horn | 1 | 1 | Linked |
| Leader: Double Spies | 1 | 1 | Linked |
| Leader: Extra Card | 1 | 1 | Linked |
| Leader: Graveyard to Hand | 1 | 1 | Linked |
| Leader: Halve Weather | 1 | 1 | Linked |
| Leader: Optimize Agile | 1 | 1 | Linked |
| Leader: Peek Hand | 1 | 1 | Linked |
| Leader: Play Fog | 1 | 1 | Linked |
| Leader: Play Frost | 1 | 1 | Linked |
| Leader: Play Rain | 1 | 1 | Linked |
| Leader: Play Weather | 1 | 1 | Linked |
| Leader: Random Medics | 1 | 1 | Linked |
| Leader: Ranged Horn | 1 | 1 | Linked |
| Leader: Scorch Close | 1 | 1 | Linked |
| Leader: Scorch Ranged | 1 | 1 | Linked |
| Leader: Scorch Siege | 1 | 1 | Linked |
| Leader: Shuffle Graveyards | 1 | 1 | Linked |
| Leader: Siege Horn | 1 | 1 | Linked |
| Leader: Steal Graveyard | 1 | 1 | Linked |
| Leader: Tutor Card | 1 | 1 | Linked |
| Mardroeme | 2 | 2 | Linked |
| Medic | 7 | 7 | Linked |
| Morale Boost | 7 | 7 | Linked |
| Muster (Shield Maidens) | 1 | 1 | Linked |
| Muster | 18 | 18 | Linked |
| None | 65 | 65 | Linked |
| Row Scorch (Close) | 1 | 1 | Linked |
| Row Scorch (Ranged) | 1 | 1 | Linked |
| Row Scorch (Siege) | 1 | 1 | Linked |
| Spy | 7 | 7 | Linked |
| Summon Avenger | 2 | 2 | Linked |
| Summoned Token | 2 | 2 | Linked |
| Tight Bond | 11 | 11 | Linked |
| Transformed Token | 2 | 2 | Linked |
| Weather: Clear | 1 | 1 | Linked |
| Weather: Fog | 1 | 1 | Linked |
| Weather: Frost | 1 | 1 | Linked |
| Weather: Rain | 1 | 1 | Linked |
| Weather: Skellige Storm | 1 | 1 | Linked |

## Playable mappings

| Internal ID | Catalogue ID | Name |
|---|---|---|
| nr_foltest_king_of_temeria | nr_foltest_king_of_temeria | Foltest: King of Temeria |
| nr_foltest_lord_commander_of_the_north | nr_foltest_lord_commander_of_the_north | Foltest: Lord Commander of the North |
| nr_foltest_son_of_medell | nr_foltest_son_of_medell | Foltest: Son of Medell |
| solenne | nr_foltest_the_siegemaster | Foltest: The Siegemaster |
| nr_foltest_the_steel_forged | nr_foltest_the_steel_forged | Foltest: The Steel-Forged |
| nr_esterad_thyssen | nr_esterad_thyssen | Esterad Thyssen |
| nr_john_natalis | nr_john_natalis | John Natalis |
| iona | nr_vernon_roche | Vernon Roche |
| nr_prince_stennis | nr_prince_stennis | Prince Stennis |
| nr_siegfried_of_denesle | nr_siegfried_of_denesle | Siegfried of Denesle |
| eira | nr_ves | Ves |
| nr_blue_stripes_commando | nr_blue_stripes_commando | Blue Stripes Commando |
| nr_sigismund_dijkstra | nr_sigismund_dijkstra | Sigismund Dijkstra |
| mira | nr_yarpen_zigrin | Yarpen Zigrin |
| nr_poor_fucking_infantry | nr_poor_fucking_infantry | Poor Fucking Infantry |
| nr_redanian_foot_soldier | nr_redanian_foot_soldier | Redanian Foot Soldier |
| nr_philippa_eilhart | nr_philippa_eilhart | Philippa Eilhart |
| sora | nr_dethmold | Dethmold |
| nr_crinfrid_reavers_dragon_hunter | nr_crinfrid_reavers_dragon_hunter | Crinfrid Reavers Dragon Hunter |
| nr_keira_metz | nr_keira_metz | Keira Metz |
| nr_sile_de_tansarville | nr_sile_de_tansarville | Síle de Tansarville |
| nr_sabrina_glevissig | nr_sabrina_glevissig | Sabrina Glevissig |
| nr_sheldon_skaggs | nr_sheldon_skaggs | Sheldon Skaggs |
| nami | nr_catapult | Catapult |
| senna | nr_ballista | Ballista |
| nr_siege_tower | nr_siege_tower | Siege Tower |
| nyra | nr_trebuchet | Trebuchet |
| yuna | nr_dun_banner_medic | Dun Banner Medic |
| kiri | nr_kaedweni_siege_expert | Kaedweni Siege Expert |
| luma | nr_thaler | Thaler |
| ng_emhyr_var_emreis_emperor_of_nilfgaard | ng_emhyr_var_emreis_emperor_of_nilfgaard | Emhyr var Emreis: Emperor of Nilfgaard |
| ng_emhyr_var_emreis_his_imperial_majesty | ng_emhyr_var_emreis_his_imperial_majesty | Emhyr var Emreis: His Imperial Majesty |
| ng_emhyr_var_emreis_invader_of_the_north | ng_emhyr_var_emreis_invader_of_the_north | Emhyr var Emreis: Invader of the North |
| ng_emhyr_var_emreis_the_relentless | ng_emhyr_var_emreis_the_relentless | Emhyr var Emreis: The Relentless |
| ng_emhyr_var_emreis_the_white_flame | ng_emhyr_var_emreis_the_white_flame | Emhyr var Emreis: The White Flame |
| ng_letho_of_gulet | ng_letho_of_gulet | Letho of Gulet |
| ng_menno_coehoorn | ng_menno_coehoorn | Menno Coehoorn |
| ng_stefan_skellen | ng_stefan_skellen | Stefan Skellen |
| ng_shilard_fitz_oesterlen | ng_shilard_fitz_oesterlen | Shilard Fitz-Oesterlen |
| ng_cahir_mawr_dyffryn_aep_ceallach | ng_cahir_mawr_dyffryn_aep_ceallach | Cahir Mawr Dyffryn aep Ceallach |
| ng_young_emissary | ng_young_emissary | Young Emissary |
| ng_rainfarn | ng_rainfarn | Rainfarn |
| ng_vattier_de_rideaux | ng_vattier_de_rideaux | Vattier de Rideaux |
| ng_impera_brigade_guard | ng_impera_brigade_guard | Impera Brigade Guard |
| ng_morteisen | ng_morteisen | Morteisen |
| ng_nausicaa_cavalry_rider | ng_nausicaa_cavalry_rider | Nausicaa Cavalry Rider |
| ng_vreemde | ng_vreemde | Vreemde |
| ng_black_infantry_archer | ng_black_infantry_archer | Black Infantry Archer |
| ng_tibor_eggebracht | ng_tibor_eggebracht | Tibor Eggebracht |
| ng_assire_var_anahid | ng_assire_var_anahid | Assire var Anahid |
| ng_fringilla_vigo | ng_fringilla_vigo | Fringilla Vigo |
| ng_renuald_aep_matsen | ng_renuald_aep_matsen | Renuald aep Matsen |
| ng_cynthia | ng_cynthia | Cynthia |
| ng_vanhemar | ng_vanhemar | Vanhemar |
| ng_puttkammer | ng_puttkammer | Puttkammer |
| ng_albrich | ng_albrich | Albrich |
| ng_sweers | ng_sweers | Sweers |
| ng_etolian_auxiliary_archers | ng_etolian_auxiliary_archers | Etolian Auxiliary Archers |
| ng_heavy_zerrikanian_fire_scorpion | ng_heavy_zerrikanian_fire_scorpion | Heavy Zerrikanian Fire Scorpion |
| ng_morvran_voorhis | ng_morvran_voorhis | Morvran Voorhis |
| ng_siege_engineer | ng_siege_engineer | Siege Engineer |
| ng_zerrikanian_fire_scorpion | ng_zerrikanian_fire_scorpion | Zerrikanian Fire Scorpion |
| ng_rotten_mangonel | ng_rotten_mangonel | Rotten Mangonel |
| ng_siege_technician | ng_siege_technician | Siege Technician |
| st_francesca_findabair_daisy_of_the_valley | st_francesca_findabair_daisy_of_the_valley | Francesca Findabair: Daisy of the Valley |
| st_francesca_findabair_hope_of_the_aen_seidhe | st_francesca_findabair_hope_of_the_aen_seidhe | Francesca Findabair: Hope of the Aen Seidhe |
| st_francesca_findabair_pureblood_elf | st_francesca_findabair_pureblood_elf | Francesca Findabair: Pureblood Elf |
| st_francesca_findabair_queen_of_dol_blathanna | st_francesca_findabair_queen_of_dol_blathanna | Francesca Findabair: Queen of Dol Blathanna |
| st_francesca_findabair_the_beautiful | st_francesca_findabair_the_beautiful | Francesca Findabair: The Beautiful |
| st_isengrim_faoiltiarna | st_isengrim_faoiltiarna | Isengrim Faoiltiarna |
| st_dennis_cranmer | st_dennis_cranmer | Dennis Cranmer |
| st_havekar_smuggler | st_havekar_smuggler | Havekar Smuggler |
| st_mahakaman_defender | st_mahakaman_defender | Mahakaman Defender |
| st_dwarven_skirmisher | st_dwarven_skirmisher | Dwarven Skirmisher |
| st_eithne | st_eithne | Eithné |
| st_iorveth | st_iorveth | Iorveth |
| st_milva | st_milva | Milva |
| st_saesenthessis | st_saesenthessis | Saesenthessis |
| st_ida_emean_aep_sivney | st_ida_emean_aep_sivney | Ida Emean aep Sivney |
| st_dol_blathanna_archer | st_dol_blathanna_archer | Dol Blathanna Archer |
| st_vrihedd_brigade_recruit | st_vrihedd_brigade_recruit | Vrihedd Brigade Recruit |
| st_elven_skirmisher | st_elven_skirmisher | Elven Skirmisher |
| st_toruviel | st_toruviel | Toruviel |
| st_riordain | st_riordain | Riordain |
| st_havekar_healer | st_havekar_healer | Havekar Healer |
| st_schirru | st_schirru | Schirrú |
| st_barclay_els | st_barclay_els | Barclay Els |
| st_dol_blathanna_scout | st_dol_blathanna_scout | Dol Blathanna Scout |
| st_filavandrel_aen_fidhail | st_filavandrel_aen_fidhail | Filavandrel aén Fidháil |
| st_yaevinn | st_yaevinn | Yaevinn |
| st_vrihedd_brigade_veteran | st_vrihedd_brigade_veteran | Vrihedd Brigade Veteran |
| st_ciaran_aep_easnillien | st_ciaran_aep_easnillien | Ciaran aep Easnillien |
| mo_eredin_breacc_glas_the_treacherous | mo_eredin_breacc_glas_the_treacherous | Eredin Bréacc Glas: The Treacherous |
| mo_eredin_bringer_of_death | mo_eredin_bringer_of_death | Eredin: Bringer of Death |
| mo_eredin_commander_of_the_red_riders | mo_eredin_commander_of_the_red_riders | Eredin: Commander of the Red Riders |
| mo_eredin_destroyer_of_worlds | mo_eredin_destroyer_of_worlds | Eredin: Destroyer of Worlds |
| cinder | mo_eredin_king_of_the_wild_hunt | Eredin: King of the Wild Hunt |
| mo_draug | mo_draug | Draug |
| vela | mo_imlerith | Imlerith |
| mo_crone_brewess | mo_crone_brewess | Crone: Brewess |
| mo_crone_weavess | mo_crone_weavess | Crone: Weavess |
| mo_crone_whispess | mo_crone_whispess | Crone: Whispess |
| tala | mo_fiend | Fiend |
| mo_forktail | mo_forktail | Forktail |
| mo_frightener | mo_frightener | Frightener |
| mo_griffin | mo_griffin | Griffin |
| mo_plague_maiden | mo_plague_maiden | Plague Maiden |
| mo_vampire_katakan | mo_vampire_katakan | Vampire: Katakan |
| vera | mo_werewolf | Werewolf |
| kora | mo_arachas | Arachas |
| rhea | mo_botchling | Botchling |
| mo_vampire_bruxa | mo_vampire_bruxa | Vampire: Bruxa |
| mo_vampire_ekimmara | mo_vampire_ekimmara | Vampire: Ekimmara |
| mo_vampire_fleder | mo_vampire_fleder | Vampire: Fleder |
| mo_vampire_garkain | mo_vampire_garkain | Vampire: Garkain |
| mo_foglet | mo_foglet | Foglet |
| mo_nekker | mo_nekker | Nekker |
| mo_ghoul | mo_ghoul | Ghoul |
| mo_leshen | mo_leshen | Leshen |
| mo_toad | mo_toad | Toad |
| lyra | mo_grave_hag | Grave Hag |
| mo_cockatrice | mo_cockatrice | Cockatrice |
| mo_endrega | mo_endrega | Endrega |
| mo_gargoyle | mo_gargoyle | Gargoyle |
| fia | mo_wyvern | Wyvern |
| mo_arachas_behemoth | mo_arachas_behemoth | Arachas Behemoth |
| juno | mo_earth_elemental | Earth Elemental |
| mo_fire_elemental | mo_fire_elemental | Fire Elemental |
| zuri | mo_ice_giant | Ice Giant |
| mo_kayran | mo_kayran | Kayran |
| mo_celaeno_harpy | mo_celaeno_harpy | Celaeno Harpy |
| asha | mo_harpy | Harpy |
| sk_crach_an_craite | sk_crach_an_craite | Crach an Craite |
| sk_king_bran | sk_king_bran | King Bran |
| sk_cerys | sk_cerys | Cerys |
| sk_blueboy_lugos | sk_blueboy_lugos | Blueboy Lugos |
| sk_clan_an_craite_warrior | sk_clan_an_craite_warrior | Clan an Craite Warrior |
| sk_madman_lugos | sk_madman_lugos | Madman Lugos |
| sk_berserker | sk_berserker | Berserker |
| sk_clan_drummond_shield_maiden | sk_clan_drummond_shield_maiden | Clan Drummond Shield Maiden |
| sk_clan_heymaey_skald | sk_clan_heymaey_skald | Clan Heymaey Skald |
| sk_clan_tordarroch_armorsmith | sk_clan_tordarroch_armorsmith | Clan Tordarroch Armorsmith |
| sk_donar_an_hindar | sk_donar_an_hindar | Donar an Hindar |
| sk_svanrige | sk_svanrige | Svanrige |
| sk_udalryk | sk_udalryk | Udalryk |
| sk_birna_bran | sk_birna_bran | Birna Bran |
| sk_kambi | sk_kambi | Kambi |
| sk_hjalmar | sk_hjalmar | Hjalmar |
| sk_ermion | sk_ermion | Ermion |
| sk_clan_brokvar_archer | sk_clan_brokvar_archer | Clan Brokvar Archer |
| sk_clan_dimun_pirate | sk_clan_dimun_pirate | Clan Dimun Pirate |
| sk_light_longship | sk_light_longship | Light Longship |
| sk_young_berserker | sk_young_berserker | Young Berserker |
| sk_war_longship | sk_war_longship | War Longship |
| sk_holger_blackhand | sk_holger_blackhand | Holger Blackhand |
| sk_draig_bon_dhu | sk_draig_bon_dhu | Draig Bon-Dhu |
| sk_olaf | sk_olaf | Olaf |
| sk_mardroeme | sk_mardroeme | Mardroeme |
| neu_cirilla_fiona_elen_riannon | neu_cirilla_fiona_elen_riannon | Cirilla Fiona Elen Riannon |
| neu_geralt_of_rivia | neu_geralt_of_rivia | Geralt of Rivia |
| neu_triss_merigold | neu_triss_merigold | Triss Merigold |
| neu_villentretenmerth | neu_villentretenmerth | Villentretenmerth |
| iris | neu_vesemir | Vesemir |
| neu_emiel_regis_rohellec_terzieff | neu_emiel_regis_rohellec_terzieff | Emiel Regis Rohellec Terzieff |
| wren | neu_zoltan_chivay | Zoltan Chivay |
| neu_roach | neu_roach | Roach |
| neu_dandelion | neu_dandelion | Dandelion |
| neu_mysterious_elf | neu_mysterious_elf | Mysterious Elf |
| neu_yennefer_of_vengerberg | neu_yennefer_of_vengerberg | Yennefer of Vengerberg |
| neu_gaunter_odimm_darkness | neu_gaunter_odimm_darkness | Gaunter O'Dimm: Darkness |
| neu_cow | neu_cow | Cow |
| neu_gaunter_odimm | neu_gaunter_odimm | Gaunter O'Dimm |
| neu_olgierd_von_everec | neu_olgierd_von_everec | Olgierd von Everec |
| horn | neu_commanders_horn | Commander's Horn |
| decoy | neu_decoy | Decoy |
| scorch | neu_scorch | Scorch |
| frost | neu_biting_frost | Biting Frost |
| fog | neu_impenetrable_fog | Impenetrable Fog |
| rain | neu_torrential_rain | Torrential Rain |
| clear | neu_clear_weather | Clear Weather |
| neu_skellige_storm | neu_skellige_storm | Skellige Storm |

## Runtime tokens

- sk_transformed_vildkaarl / Transformed Vildkaarl / transformation only
- sk_hemdall / Hemdall / summon only
- sk_transformed_young_vildkaarl / Transformed Young Vildkaarl / transformation only
- neu_bovine_defense_force / Bovine Defense Force / summon only
