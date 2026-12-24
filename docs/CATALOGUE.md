# Complete reference catalogue (9.6)

Open **Browse catalogue** in Match setup. Search by name, reference ID, old ID, group or ability. Combine faction, category, row, ability, expansion and status filters. Open an entry for rules, group and quantity. Status distinguishes collectible, token, playable and reference-only entries. The separate deck builder still offers only the existing playable cards.

## Data and trust boundary

The normalized view in `packages/cards/catalogue.ts` imports the existing 16-field master export in `reference/catalogue.json` on demand. It exposes numeric strengths and quantities, Boolean Hero flags, original ability labels, parsed ability lists, groups, rows and expansion. No inference from display names. Raw rule text, art descriptions and source links remain in the export. Source metadata is not a claim of verified mechanics.

All 185 definitions are distinct. There are 150 collectible unit definitions (205 copies), 22 leaders, four specials, five weather definitions and four zero-copy tokens. The 181 collectible definitions include leaders. Two transformed Vildkaarl records and the summoned Hemdall and Bovine Defense Force are tokens. The six faction totals are Northern Realms 30, Nilfgaardian Empire 34, Scoia'tael 28, Monsters 40, Skellige 29 and Neutral 24.

62 deck cards (55 units and seven specials) and 22 leaders have live counterparts. The 101 other entries are reference-only. The raw records stay inert. Existing deck limits are independent of workbook quantities. Never construct game cards from the reference view. The existing engine validates against its own trusted definitions. Version 1 saved lists still contain ordered legacy IDs. No rewrite is required.

All five faction profiles now expose a passive key and a list of catalogue leader IDs. Neutral remains shared. Existing IDs stay unchanged. For new cards the internal ID equals the reference ID. All 22 leaders are selectable. Missing portraits use faction artwork. Coverage counts refer to catalogue labels, so unlinked unit variants of row Scorch remain listed even though leaders support row Scorch.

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
| Agile | 2 | 11 | Partial |
| Berserker | 0 | 2 | Unsupported |
| Commander's Horn | 1 | 3 | Partial |
| Decoy | 1 | 1 | Linked |
| Global Scorch | 1 | 2 | Partial |
| Hero | 8 | 25 | Partial |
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
| Mardroeme | 0 | 2 | Unsupported |
| Medic | 3 | 7 | Partial |
| Morale Boost | 2 | 7 | Partial |
| Muster (Shield Maidens) | 0 | 1 | Unsupported |
| Muster | 4 | 18 | Partial |
| None | 27 | 65 | Partial |
| Row Scorch (Close) | 0 | 1 | Unsupported |
| Row Scorch (Ranged) | 0 | 1 | Unsupported |
| Row Scorch (Siege) | 0 | 1 | Unsupported |
| Spy | 2 | 7 | Partial |
| Summon Avenger | 0 | 2 | Unsupported |
| Summoned Token | 0 | 2 | Unsupported |
| Tight Bond | 7 | 11 | Partial |
| Transformed Token | 0 | 2 | Unsupported |
| Weather: Clear | 1 | 1 | Linked |
| Weather: Fog | 1 | 1 | Linked |
| Weather: Frost | 1 | 1 | Linked |
| Weather: Rain | 1 | 1 | Linked |
| Weather: Skellige Storm | 0 | 1 | Unsupported |

## Playable mappings

| Internal ID | Catalogue ID | Name |
|---|---|---|
| nr_foltest_king_of_temeria | nr_foltest_king_of_temeria | Foltest: King of Temeria |
| nr_foltest_lord_commander_of_the_north | nr_foltest_lord_commander_of_the_north | Foltest: Lord Commander of the North |
| nr_foltest_son_of_medell | nr_foltest_son_of_medell | Foltest: Son of Medell |
| solenne | nr_foltest_the_siegemaster | Foltest: The Siegemaster |
| nr_foltest_the_steel_forged | nr_foltest_the_steel_forged | Foltest: The Steel-Forged |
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
| ng_emhyr_var_emreis_emperor_of_nilfgaard | ng_emhyr_var_emreis_emperor_of_nilfgaard | Emhyr var Emreis: Emperor of Nilfgaard |
| ng_emhyr_var_emreis_his_imperial_majesty | ng_emhyr_var_emreis_his_imperial_majesty | Emhyr var Emreis: His Imperial Majesty |
| ng_emhyr_var_emreis_invader_of_the_north | ng_emhyr_var_emreis_invader_of_the_north | Emhyr var Emreis: Invader of the North |
| ng_emhyr_var_emreis_the_relentless | ng_emhyr_var_emreis_the_relentless | Emhyr var Emreis: The Relentless |
| ng_emhyr_var_emreis_the_white_flame | ng_emhyr_var_emreis_the_white_flame | Emhyr var Emreis: The White Flame |
| ng_letho_of_gulet | ng_letho_of_gulet | Letho of Gulet |
| ng_stefan_skellen | ng_stefan_skellen | Stefan Skellen |
| ng_young_emissary | ng_young_emissary | Young Emissary |
| ng_impera_brigade_guard | ng_impera_brigade_guard | Impera Brigade Guard |
| ng_nausicaa_cavalry_rider | ng_nausicaa_cavalry_rider | Nausicaa Cavalry Rider |
| ng_black_infantry_archer | ng_black_infantry_archer | Black Infantry Archer |
| ng_tibor_eggebracht | ng_tibor_eggebracht | Tibor Eggebracht |
| ng_assire_var_anahid | ng_assire_var_anahid | Assire var Anahid |
| ng_etolian_auxiliary_archers | ng_etolian_auxiliary_archers | Etolian Auxiliary Archers |
| ng_heavy_zerrikanian_fire_scorpion | ng_heavy_zerrikanian_fire_scorpion | Heavy Zerrikanian Fire Scorpion |
| ng_morvran_voorhis | ng_morvran_voorhis | Morvran Voorhis |
| ng_siege_engineer | ng_siege_engineer | Siege Engineer |
| st_francesca_findabair_daisy_of_the_valley | st_francesca_findabair_daisy_of_the_valley | Francesca Findabair: Daisy of the Valley |
| st_francesca_findabair_hope_of_the_aen_seidhe | st_francesca_findabair_hope_of_the_aen_seidhe | Francesca Findabair: Hope of the Aen Seidhe |
| st_francesca_findabair_pureblood_elf | st_francesca_findabair_pureblood_elf | Francesca Findabair: Pureblood Elf |
| st_francesca_findabair_queen_of_dol_blathanna | st_francesca_findabair_queen_of_dol_blathanna | Francesca Findabair: Queen of Dol Blathanna |
| st_francesca_findabair_the_beautiful | st_francesca_findabair_the_beautiful | Francesca Findabair: The Beautiful |
| st_dennis_cranmer | st_dennis_cranmer | Dennis Cranmer |
| st_havekar_smuggler | st_havekar_smuggler | Havekar Smuggler |
| st_mahakaman_defender | st_mahakaman_defender | Mahakaman Defender |
| st_dwarven_skirmisher | st_dwarven_skirmisher | Dwarven Skirmisher |
| st_eithne | st_eithne | Eithné |
| st_iorveth | st_iorveth | Iorveth |
| st_milva | st_milva | Milva |
| st_ida_emean_aep_sivney | st_ida_emean_aep_sivney | Ida Emean aep Sivney |
| st_havekar_healer | st_havekar_healer | Havekar Healer |
| st_dol_blathanna_scout | st_dol_blathanna_scout | Dol Blathanna Scout |
| mo_eredin_breacc_glas_the_treacherous | mo_eredin_breacc_glas_the_treacherous | Eredin Bréacc Glas: The Treacherous |
| mo_eredin_bringer_of_death | mo_eredin_bringer_of_death | Eredin: Bringer of Death |
| mo_eredin_commander_of_the_red_riders | mo_eredin_commander_of_the_red_riders | Eredin: Commander of the Red Riders |
| mo_eredin_destroyer_of_worlds | mo_eredin_destroyer_of_worlds | Eredin: Destroyer of Worlds |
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
| sk_crach_an_craite | sk_crach_an_craite | Crach an Craite |
| sk_king_bran | sk_king_bran | King Bran |
| sk_blueboy_lugos | sk_blueboy_lugos | Blueboy Lugos |
| sk_clan_an_craite_warrior | sk_clan_an_craite_warrior | Clan an Craite Warrior |
| sk_madman_lugos | sk_madman_lugos | Madman Lugos |
| sk_clan_drummond_shield_maiden | sk_clan_drummond_shield_maiden | Clan Drummond Shield Maiden |
| sk_clan_heymaey_skald | sk_clan_heymaey_skald | Clan Heymaey Skald |
| sk_clan_tordarroch_armorsmith | sk_clan_tordarroch_armorsmith | Clan Tordarroch Armorsmith |
| sk_donar_an_hindar | sk_donar_an_hindar | Donar an Hindar |
| sk_hjalmar | sk_hjalmar | Hjalmar |
| sk_clan_brokvar_archer | sk_clan_brokvar_archer | Clan Brokvar Archer |
| sk_light_longship | sk_light_longship | Light Longship |
| sk_war_longship | sk_war_longship | War Longship |
| iris | neu_vesemir | Vesemir |
| wren | neu_zoltan_chivay | Zoltan Chivay |
| horn | neu_commanders_horn | Commander's Horn |
| decoy | neu_decoy | Decoy |
| scorch | neu_scorch | Scorch |
| frost | neu_biting_frost | Biting Frost |
| fog | neu_impenetrable_fog | Impenetrable Fog |
| rain | neu_torrential_rain | Torrential Rain |
| clear | neu_clear_weather | Clear Weather |

## Remaining reference-only entries

- nr_esterad_thyssen / Esterad Thyssen (Hero)
- nr_john_natalis / John Natalis (Hero)
- nr_prince_stennis / Prince Stennis (Spy)
- nr_siegfried_of_denesle / Siegfried of Denesle (None)
- nr_blue_stripes_commando / Blue Stripes Commando (Tight Bond)
- nr_sigismund_dijkstra / Sigismund Dijkstra (Spy)
- nr_poor_fucking_infantry / Poor Fucking Infantry (Tight Bond)
- nr_redanian_foot_soldier / Redanian Foot Soldier (None)
- nr_philippa_eilhart / Philippa Eilhart (Hero)
- nr_crinfrid_reavers_dragon_hunter / Crinfrid Reavers Dragon Hunter (Tight Bond)
- nr_keira_metz / Keira Metz (None)
- nr_sile_de_tansarville / Síle de Tansarville (None)
- nr_sabrina_glevissig / Sabrina Glevissig (None)
- nr_sheldon_skaggs / Sheldon Skaggs (None)
- nr_siege_tower / Siege Tower (None)
- ng_menno_coehoorn / Menno Coehoorn (Hero + Medic)
- ng_shilard_fitz_oesterlen / Shilard Fitz-Oesterlen (Spy)
- ng_cahir_mawr_dyffryn_aep_ceallach / Cahir Mawr Dyffryn aep Ceallach (None)
- ng_rainfarn / Rainfarn (None)
- ng_vattier_de_rideaux / Vattier de Rideaux (Spy)
- ng_morteisen / Morteisen (None)
- ng_vreemde / Vreemde (None)
- ng_fringilla_vigo / Fringilla Vigo (None)
- ng_renuald_aep_matsen / Renuald aep Matsen (None)
- ng_cynthia / Cynthia (None)
- ng_vanhemar / Vanhemar (None)
- ng_puttkammer / Puttkammer (None)
- ng_albrich / Albrich (None)
- ng_sweers / Sweers (None)
- ng_zerrikanian_fire_scorpion / Zerrikanian Fire Scorpion (None)
- ng_rotten_mangonel / Rotten Mangonel (None)
- ng_siege_technician / Siege Technician (Medic)
- st_isengrim_faoiltiarna / Isengrim Faoiltiarna (Hero + Morale Boost)
- st_saesenthessis / Saesenthessis (Hero)
- st_dol_blathanna_archer / Dol Blathanna Archer (None)
- st_vrihedd_brigade_recruit / Vrihedd Brigade Recruit (None)
- st_elven_skirmisher / Elven Skirmisher (Muster)
- st_toruviel / Toruviel (None)
- st_riordain / Riordain (None)
- st_schirru / Schirrú (Row Scorch (Siege))
- st_barclay_els / Barclay Els (Agile)
- st_filavandrel_aen_fidhail / Filavandrel aén Fidháil (Agile)
- st_yaevinn / Yaevinn (Agile)
- st_vrihedd_brigade_veteran / Vrihedd Brigade Veteran (Agile)
- st_ciaran_aep_easnillien / Ciaran aep Easnillien (Agile)
- mo_draug / Draug (Hero)
- mo_crone_brewess / Crone: Brewess (Muster)
- mo_crone_weavess / Crone: Weavess (Muster)
- mo_crone_whispess / Crone: Whispess (Muster)
- mo_forktail / Forktail (None)
- mo_frightener / Frightener (None)
- mo_griffin / Griffin (None)
- mo_plague_maiden / Plague Maiden (None)
- mo_vampire_katakan / Vampire: Katakan (Muster)
- mo_vampire_bruxa / Vampire: Bruxa (Muster)
- mo_vampire_ekimmara / Vampire: Ekimmara (Muster)
- mo_vampire_fleder / Vampire: Fleder (Muster)
- mo_vampire_garkain / Vampire: Garkain (Muster)
- mo_foglet / Foglet (None)
- mo_nekker / Nekker (Muster)
- mo_ghoul / Ghoul (Muster)
- mo_leshen / Leshen (Hero)
- mo_toad / Toad (Row Scorch (Ranged))
- mo_cockatrice / Cockatrice (None)
- mo_endrega / Endrega (None)
- mo_gargoyle / Gargoyle (None)
- mo_arachas_behemoth / Arachas Behemoth (Muster)
- mo_fire_elemental / Fire Elemental (None)
- mo_kayran / Kayran (Hero + Agile + Morale Boost)
- mo_celaeno_harpy / Celaeno Harpy (Agile)
- sk_cerys / Cerys (Hero + Muster (Shield Maidens))
- sk_berserker / Berserker (Berserker)
- sk_svanrige / Svanrige (None)
- sk_udalryk / Udalryk (None)
- sk_birna_bran / Birna Bran (Medic)
- sk_kambi / Kambi (Summon Avenger)
- sk_ermion / Ermion (Hero + Mardroeme)
- sk_clan_dimun_pirate / Clan Dimun Pirate (Global Scorch)
- sk_young_berserker / Young Berserker (Berserker)
- sk_holger_blackhand / Holger Blackhand (None)
- sk_draig_bon_dhu / Draig Bon-Dhu (Commander's Horn)
- sk_olaf / Olaf (Agile + Morale Boost)
- sk_mardroeme / Mardroeme (Mardroeme)
- sk_transformed_vildkaarl / Transformed Vildkaarl (Morale Boost + Transformed Token)
- sk_hemdall / Hemdall (Hero + Summoned Token)
- sk_transformed_young_vildkaarl / Transformed Young Vildkaarl (Tight Bond + Transformed Token)
- neu_cirilla_fiona_elen_riannon / Cirilla Fiona Elen Riannon (Hero)
- neu_geralt_of_rivia / Geralt of Rivia (Hero)
- neu_triss_merigold / Triss Merigold (Hero)
- neu_villentretenmerth / Villentretenmerth (Row Scorch (Close))
- neu_emiel_regis_rohellec_terzieff / Emiel Regis Rohellec Terzieff (None)
- neu_roach / Roach (None)
- neu_dandelion / Dandelion (Commander's Horn)
- neu_mysterious_elf / Mysterious Elf (Hero + Spy)
- neu_yennefer_of_vengerberg / Yennefer of Vengerberg (Hero + Medic)
- neu_gaunter_odimm_darkness / Gaunter O'Dimm: Darkness (Muster)
- neu_cow / Cow (Summon Avenger)
- neu_gaunter_odimm / Gaunter O'Dimm (Muster)
- neu_olgierd_von_everec / Olgierd von Everec (Agile + Morale Boost)
- neu_skellige_storm / Skellige Storm (Weather: Skellige Storm)
- neu_bovine_defense_force / Bovine Defense Force (Summoned Token)
