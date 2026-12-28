# Wild Hunt reference audit

## 9.9 reconciliation

[Prima's Wild Hunt deck rules](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/basics-of-gwent) tie unit availability to the collection. [Gamer Guides' Wild Hunt walkthrough](https://www.gamerguides.com/the-witcher-3-wild-hunt/guide/walkthrough/white-orchard) corroborates one leader, at least 22 units and at most ten specials. The game unlocks the full pool for each seat. See [individual evidence](CATALOGUE.md) for copy decisions.

[Prima's ability guide](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types) supports Horn bonuses on transformed units and recommends Mardroeme for revived Berserkers. It does not demonstrate both special slots, the later deployment sequence or the exact returned card after each removal. Retain all three 9.8 interpretations and earlier provisional rulings pending direct Wild Hunt evidence. The timer, mirrored faction conflicts and free collection remain project choices.


## 9.8 evidence review

[Prima's Wild Hunt Complete Edition guide, Berserker and Mardroeme](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types) supports transforming deployed Berserkers and applying Horn bonuses to transformed units. Three implementation choices remain provisional.

1. A later Berserker, including one revived by Medic, transforms immediately under an active effect. The guide discusses the opposite play order. A recorded later deployment would settle this.
2. Mardroeme and the Horn special share a slot. Horn bonuses can also come from a unit or coexist with Ermion. The scoring example alone cannot establish whether two specials fit. Verify by playing both specials on the same row in both orders.
3. Decoy, Scorch and cleanup restore the original collectible identity. Prima recommends having Mardroeme ready for a revived Berserker, which supports reversion indirectly. The exact face after each exit still needs an observed hand or discard view.

Earlier provisional interactions remain provisional. Automated tests establish local consistency. They cannot demonstrate exact Wild Hunt parity.


## 9.7B transformations and Storm

The supplied master sheet defines the three Skellige units, two new deck effects and four zero-copy tokens. [Prima's Wild Hunt Complete Edition guide](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types) corroborates the two transformed strengths and abilities, Ermion's Ranged restriction, and Storm's two rows. The guide advises pairing a revived Berserker with Mardroeme. Its three-young example gives 24 base points. Existing Tight Bond scoring yields 72 effective points before other effects.

Provisional interactions include applying a persistent effect to later deployments, including Medics, sharing the Horn slot with special Mardroeme, and reverting the form to the original collectible on Decoy, Scorch or round cleanup. No extra copy is created. Decoy can target transformed units but not independent Avenger summons. Storm overlaps other weather without stacking. Eredin can select Storm, while named single-weather searches retain their original restrictions.


## 9.7A unit coverage

The master sheet supplies unit fields, links and trigger descriptions. The engine reuses existing row thresholds, immunity and seeded Muster rules. Workbook consistency does not settle edge cases.

Provisional decisions include counting Pirate itself for global Scorch, allowing a special Horn to double its unit counterpart, and symmetric Arachas summons. Decoy returns the source without summoning. Summoned tokens cannot be returned with Decoy and disappear on removal. Avenger summons enter Close Combat after cleanup unless the match ended. Retaining a source prevents cleanup activation. Generated tokens have independent IDs and do not count toward collectible conservation. The CPU evaluates immediate effects and estimates future Avenger value without inspecting opponent hands.


## 9.6 leader evidence and limits

Compared the supplied workbook leader entries with [Prima's Wild Hunt Complete Edition guide](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types). The catalogue mapping lists the identities and the typed definitions record the implemented targets. Neither list assigns group summoning to a leader. Muster remains a unit trigger.

The following interactions are provisional pending recorded Wild Hunt edge cases.

- White Flame cancels opposing leaders before opening bonuses, including passives. Two cancellers neutralize each other. Faction bonuses survive.
- Row Scorch counts Heroes toward the threshold but removes only tied strongest ordinary units. Double Spy strength applies once across both sides after morale and before Horn. Identical passives do not compound.
- Random revival samples eligible ordinary units at each step and uses a legal default row. Invader affects battlefield revival only. Both hand retrieval leaders always require an explicit choice, even against Invader. Prima excludes Heroes for Bringer of Death and describes The Relentless as taking a non-Hero. Both examples follow Medic eligibility. Special and weather cards remain provisionally excluded pending Wild Hunt footage showing selectable targets. The guide mentions leader effects returning units to play without demonstrating either hand picker. Crach includes specials and Heroes when reshuffling.
- Peek uses a private snapshot. CPU decisions do not retain revealed identities or depend on hidden draw order. Search is bounded. The 60-second clock during targeting remains a house rule.


## 9.5 faction passives

The supplied workbook's faction table and [Prima's Wild Hunt guide](https://primagames.com/tips/how-play-gwent-witcher-3-wild-hunt) support Northern Realms drawing after a win, Nilfgaard winning ties, Scoia'tael choosing initiative and Monsters retaining a random unit. The workbook specifies the start of battle for Scoia'tael, so the choice is made once during the opening, before the clock. [Gamer Guides' Blood and Wine walkthrough](https://www.gamerguides.com/the-witcher-3-wild-hunt/guide/hearts-of-stone-dlc/walkthrough) corroborates Skellige returning two random discards in round three. [Prima's leader guide](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types) corroborates Emhyr's Rain, Francesca's Ranged doubling and Bran's always-on weather protection. No tabletop or standalone rules were used.

### Resolution and provisional decisions

- Record actual scores. If exactly one side is Nilfgaard it wins an equal score and starts the next round. In a Nilfgaard mirror the bonuses cancel. Ordinary ties credit both players and alternate initiative. Two Scoia'tael players keep the seeded coin toss. These mirror policies and tie initiative are project decisions.
- Resolve the match before between-round effects. On continuing rounds the Northern Realms winner draws one if available. Monsters keeps one seeded ordinary unit even on a tie or loss, excluding Heroes, Decoys and opposing Spies. Exact retention eligibility and outcomes remain provisional.
- Move remaining board cards to their battlefield side's discard and clear weather and Horn. On entering round three only, Skellige samples up to two non-Hero units without replacement. Resolve player then CPU with separate seeded streams. Revivals use normal deployment, including triggered abilities. Empty pools do nothing. Hero and special exclusions, trigger behavior, automatic first eligible placement and simultaneous ordering are provisional. Confirm with controlled Wild Hunt gameplay before claiming equivalence.
- Bran halves printed power under weather, rounding up per workbook, before Bond, Morale and Horn. Occupied-row restrictions for Francesca and Foltest, rounding edge cases and combined scoring remain provisional. The timer remains a project rule.
- CPU opening choice uses its own hand. The current Scoia'tael starter prefers to act second. Normal and Hard estimate retention and revival value from public boards and discards. All levels account for Nilfgaard ties. No strategy reads the opponent's hidden hand, pile or future draw order.

## 9.1D interaction review

This section supersedes the provisional notes below where evidence permits. The sources concern the Wild Hunt minigame. No tabletop or standalone rules were used. The workbook supplies the roster and group labels. It cannot show prompts, event timing or the state of a hidden pile.

### Confirmed interactions

[Prima's Complete Edition guide](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types), under Medics and More Medics, describes two Medics and their final target entering during one play. Medics and Spies and Medics and Muster Cards describe the revived unit using its own ability. Resolve each target in order before changing turns. The CPU uses the same resolution and samples at most 12 paths per card. Heroes and specials remain ineligible.

The guide's Arachas example and its opening-hand advice support immediate group deployment from hand and deck. Other discarded copies require separate retrieval. Only regular Arachas are playable here. Summoned units do not start duplicate waves.

### Still provisional

| Question | Current decision | Evidence still needed |
|---|---|---|
| Combined Siege score | Keep weather base 1, then Bond, Morale and Horn. Two Catapults, one Expert and Horn score 14 in Rain and 70 after clearing. | Prima's Tight Bond example establishes 70 without Rain. A Wild Hunt capture with all four effects and visible values would establish the wet result. |
| Muster shuffle | Keep the existing seeded shuffle. | Group deployment does not establish subsequent order. A controlled draw-order comparison or explicit Wild Hunt developer explanation is needed. |
| Medic selection | Require a complete path if possible. Allow a lone Medic when no legal target exists. | The guide demonstrates chaining, but does not demonstrate whether each prompt can be skipped or when choices are requested. A recording attempting to decline a legal target would resolve this. |
| Monsters | Keep one eligible unit on continuing rounds including losses and ties. Exclude Heroes, Decoy and opposing Spies. | [Prima's faction guide](https://primagames.com/tips/how-play-gwent-witcher-3-wild-hunt) describes a random surviving unit. [Sokkus's walkthrough](https://gamefaqs.gamespot.com/xboxone/702759-the-witcher-3-wild-hunt/faqs/71896?page=17) mentions both each round and winning. Neither isolates tied and lost rounds or all exclusions. Test each outcome with a single candidate of each kind. |
| Empty Siege | Keep Foltest unavailable without an eligible Siege unit or with an existing Horn. | Prima's Siegemaster entry specifies doubling and Horn interaction. It does not demonstrate attempting activation on an empty row. Check an unused leader before and after placing the first unit. |

These tests preserve current decisions while verification is outstanding. Passing them does not establish equivalence to Wild Hunt.

## 9.1C rules at merge

Based on the supplied workbook (All Cards master sheet, exported in reference/catalogue.json), [Prima's Wild Hunt Complete Edition ability guide](https://primagames.com/eguides/the-witcher-3-wild-hunt-the-complete-edition-eguide/gwent/card-unit-and-ability-types) and [Prima's in-game faction guide](https://primagames.com/tips/how-play-gwent-witcher-3-wild-hunt). The earlier [Spy replay tip](https://www.gwentcards.com/) agrees with the guide. The local recordings are prototype demonstrations. No Wild Hunt gameplay footage was supplied in the workspace. No tabletop or standalone rules were used.

| Interaction | Evidence and implementation |
|---|---|
| Global Scorch | Prima's weather example removes tied one-point units. This contradicts the seven-point threshold in the earlier GosuNoob list. Snapshot both sides, ignore Heroes and specials, then discard every tied maximum simultaneously. No row variant is playable. |
| Scoring | Prima's Catapult example gives 32 for the pair, 35 with one Siege Expert and 70 after Horn. Apply Bond before other units' Morale, then one Horn. Heroes retain printed strength and cannot be targeted by normal effects. Weather sets ordinary base to one. The exact four-effect combination under weather remains unverified. |
| Medic | Select a non-Hero unit from your discard. A revived Spy plays across the board and draws again. Each discard position is used at most once. Chained Medic and revived Muster paths remain supported. Mandatory selection and exact chain timing are provisional. |
| Muster | Three playable Arachas share one group. Behemoth belongs to the reference group but remains unavailable. Pull matching hand and deck units once, never discards. Seeded shuffle remains a house rule pending evidence. |
| Spy | The player deploying it draws. Decoy transfers the card to the capturing hand. Scorch and round cleanup discard on the receiving battlefield side, even after replay. The instance ID stays unchanged. |
| Leaders | Foltest doubles Siege only and shares the Horn slot. Requiring an occupied eligible row remains a prototype restriction. Eredin plays an actual weather card from the deck including Clear Weather. The selection list hides deck order. Each activation costs one turn and one match-wide use. |
| Factions | Northern Realms draws after winning a continuing round. Monsters retains one random unit between rounds. Retain the prototype exclusions for Heroes, Decoy and opposing Spies pending evidence. Seeded selection, no end-of-match bonus and the 60-second turn limit remain project decisions. |

The following sections describe earlier builds. This section supersedes conflicting behavior.

## 9.1B evidence and current behavior

The [Wild Hunt card tables](https://www.gosunoob.com/witcher-3/witcher-3-gwent-cards-list/) corroborate the supplied unit values for the [22 live units](CATALOGUE_MAPPING.md). The status unit-fields-checked covers faction, printed strength, row, Hero flag and primary ability only. Harpy is listed under Ranged with Agile, which permits either front row or Ranged. The [Gamepressure table](https://www.gamepressure.com/thewitcher3/opponents-list-of-cards-and-players/z67870) disagrees on Botchling. I used the workbook and GosuNoob agreement on no Muster. No group membership beyond playable copies or collectible quantity is certified.

Six effect-checked specials cover the three weather rows, clearing, friendly Horn and Decoy. Weather changes ordinary base strength to one on both sides. Clear removes all weather and leaves Horn. The [Spy replay example](https://www.gwentcards.com/) supports giving the captured unit to the Decoy player. Playing it again grants that player the draw and preserves its instance ID. CPU evaluation accounts for the possible redraw. A Spy removed without capture still goes to its last player on cleanup or Scorch, pending confirmation.

Scorch is marked conflicting. GosuNoob gives a threshold that disagrees with the supplied global strongest-tie rule. We retained simultaneous removal of the highest effective non-Hero units. All other 156 entries remain unverified, including leaders. Filter verification.status in the export for the complete lists. Every raw record stays disabled. No entries were promoted on name alone.

Provisional interaction order is weather, Morale from other units, same-group Bond multiplier, then one Horn. Under Rain, two Catapults with one Siege Expert and Horn contribute eight each in this implementation. Heroes keep printed strength. The order, immunity edge cases, chained Medic choices, Muster shuffle timing and discard routing need independent in-game confirmation. The automated tests specify prototype behavior. The 60-second pass, starter copy limits, leader variants and existing faction rules remain project decisions. Standalone and tabletop rules were excluded.

## Historical 9.1A checklist audit

Scope is the minigame in The Witcher 3: Wild Hunt including expansions. Standalone GWENT and tabletop editions are excluded. This is a partial verification report. All 185 records remain unverified as complete definitions.

## Evidence and corrections

The [Wild Hunt collection checklist](https://www.gwentcards.com/) is a community source. Its 250 checklist lines include repeated copies. For each workbook name, remove location suffixes from checklist labels, strip numbered copy markers, lowercase and compare only ASCII letters and digits. Count matching labels. Zero means no label match, including possible spelling variants and generated units. A match cannot establish identity across variants.

168 raw counts agree, 3 differ and 14 names have no match. The site's own missing-card note explicitly accounts for a second Ballista, third Clear Weather and third Torrential Rain. These support the workbook counts. The same note identifies a **second Albrich** despite both the table and workbook listing one. Flag Albrich for a second source before correcting the raw export. No copy count here establishes a playable deck limit.

## Rules evidence

The [rules and tips on the checklist](https://www.gwentcards.com/) support the 22-unit minimum, ten-special maximum, round closure by mutual passes and playing a captured opposing Spy after Decoy. The last point conflicts with the current return-to-owner rule. The prototype's 60-second automatic pass is a house rule.

[Live mapping differences](CATALOGUE_MAPPING.md) compare implementation to workbook only. Neither leader has been changed. The workbook describes Siege-only doubling for Foltest and playing weather from the deck for Eredin. Faction bonuses, ties, redraw timing, effect ordering and interactions still need independent verification. No gameplay, storage, CPU, artwork or availability changes in this audit.

## Outstanding verification by workbook ID

For every row below, faction, strength, row, abilities, linked groups and Hero status remain unchecked against independent sources. Count agrees means raw label count only. See exceptions above.

| Workbook ID | Workbook copies | Checklist labels | Raw comparison |
|---|---:|---:|---|
| nr_foltest_king_of_temeria | 1 | 1 | count agrees |
| nr_foltest_lord_commander_of_the_north | 1 | 1 | count agrees |
| nr_foltest_son_of_medell | 1 | 1 | count agrees |
| nr_foltest_the_siegemaster | 1 | 1 | count agrees |
| nr_foltest_the_steel_forged | 1 | 1 | count agrees |
| nr_esterad_thyssen | 1 | 1 | count agrees |
| nr_john_natalis | 1 | 1 | count agrees |
| nr_vernon_roche | 1 | 1 | count agrees |
| nr_prince_stennis | 1 | 1 | count agrees |
| nr_siegfried_of_denesle | 1 | 1 | count agrees |
| nr_ves | 1 | 1 | count agrees |
| nr_blue_stripes_commando | 3 | 3 | count agrees |
| nr_sigismund_dijkstra | 1 | 1 | count agrees |
| nr_yarpen_zigrin | 1 | 1 | count agrees |
| nr_poor_fucking_infantry | 3 | 3 | count agrees |
| nr_redanian_foot_soldier | 2 | 2 | count agrees |
| nr_philippa_eilhart | 1 | 1 | count agrees |
| nr_dethmold | 1 | 1 | count agrees |
| nr_crinfrid_reavers_dragon_hunter | 3 | 3 | count agrees |
| nr_keira_metz | 1 | 1 | count agrees |
| nr_sile_de_tansarville | 1 | 0 | unmatched |
| nr_sabrina_glevissig | 1 | 1 | count agrees |
| nr_sheldon_skaggs | 1 | 1 | count agrees |
| nr_catapult | 2 | 2 | count agrees |
| nr_ballista | 2 | 1 | check count |
| nr_siege_tower | 1 | 1 | count agrees |
| nr_trebuchet | 2 | 2 | count agrees |
| nr_dun_banner_medic | 1 | 1 | count agrees |
| nr_kaedweni_siege_expert | 3 | 3 | count agrees |
| nr_thaler | 1 | 1 | count agrees |
| ng_emhyr_var_emreis_emperor_of_nilfgaard | 1 | 1 | count agrees |
| ng_emhyr_var_emreis_his_imperial_majesty | 1 | 1 | count agrees |
| ng_emhyr_var_emreis_invader_of_the_north | 1 | 1 | count agrees |
| ng_emhyr_var_emreis_the_relentless | 1 | 1 | count agrees |
| ng_emhyr_var_emreis_the_white_flame | 1 | 1 | count agrees |
| ng_letho_of_gulet | 1 | 1 | count agrees |
| ng_menno_coehoorn | 1 | 1 | count agrees |
| ng_stefan_skellen | 1 | 1 | count agrees |
| ng_shilard_fitz_oesterlen | 1 | 1 | count agrees |
| ng_cahir_mawr_dyffryn_aep_ceallach | 1 | 1 | count agrees |
| ng_young_emissary | 2 | 2 | count agrees |
| ng_rainfarn | 1 | 1 | count agrees |
| ng_vattier_de_rideaux | 1 | 1 | count agrees |
| ng_impera_brigade_guard | 4 | 4 | count agrees |
| ng_morteisen | 1 | 1 | count agrees |
| ng_nausicaa_cavalry_rider | 3 | 3 | count agrees |
| ng_vreemde | 1 | 1 | count agrees |
| ng_black_infantry_archer | 2 | 2 | count agrees |
| ng_tibor_eggebracht | 1 | 1 | count agrees |
| ng_assire_var_anahid | 1 | 1 | count agrees |
| ng_fringilla_vigo | 1 | 1 | count agrees |
| ng_renuald_aep_matsen | 1 | 1 | count agrees |
| ng_cynthia | 1 | 1 | count agrees |
| ng_vanhemar | 1 | 1 | count agrees |
| ng_puttkammer | 1 | 1 | count agrees |
| ng_albrich | 1 | 1 | count agrees |
| ng_sweers | 1 | 1 | count agrees |
| ng_etolian_auxiliary_archers | 2 | 2 | count agrees |
| ng_heavy_zerrikanian_fire_scorpion | 1 | 1 | count agrees |
| ng_morvran_voorhis | 1 | 1 | count agrees |
| ng_siege_engineer | 1 | 1 | count agrees |
| ng_zerrikanian_fire_scorpion | 1 | 1 | count agrees |
| ng_rotten_mangonel | 1 | 1 | count agrees |
| ng_siege_technician | 1 | 1 | count agrees |
| st_francesca_findabair_daisy_of_the_valley | 1 | 1 | count agrees |
| st_francesca_findabair_hope_of_the_aen_seidhe | 1 | 1 | count agrees |
| st_francesca_findabair_pureblood_elf | 1 | 1 | count agrees |
| st_francesca_findabair_queen_of_dol_blathanna | 1 | 1 | count agrees |
| st_francesca_findabair_the_beautiful | 1 | 1 | count agrees |
| st_isengrim_faoiltiarna | 1 | 0 | unmatched |
| st_dennis_cranmer | 1 | 1 | count agrees |
| st_havekar_smuggler | 3 | 3 | count agrees |
| st_mahakaman_defender | 5 | 5 | count agrees |
| st_dwarven_skirmisher | 3 | 3 | count agrees |
| st_eithne | 1 | 0 | unmatched |
| st_iorveth | 1 | 1 | count agrees |
| st_milva | 1 | 1 | count agrees |
| st_saesenthessis | 1 | 1 | count agrees |
| st_ida_emean_aep_sivney | 1 | 1 | count agrees |
| st_dol_blathanna_archer | 1 | 1 | count agrees |
| st_vrihedd_brigade_recruit | 1 | 1 | count agrees |
| st_elven_skirmisher | 3 | 3 | count agrees |
| st_toruviel | 1 | 1 | count agrees |
| st_riordain | 1 | 1 | count agrees |
| st_havekar_healer | 3 | 3 | count agrees |
| st_schirru | 1 | 0 | unmatched |
| st_barclay_els | 1 | 1 | count agrees |
| st_dol_blathanna_scout | 3 | 3 | count agrees |
| st_filavandrel_aen_fidhail | 1 | 0 | unmatched |
| st_yaevinn | 1 | 1 | count agrees |
| st_vrihedd_brigade_veteran | 2 | 2 | count agrees |
| st_ciaran_aep_easnillien | 1 | 1 | count agrees |
| mo_eredin_breacc_glas_the_treacherous | 1 | 0 | unmatched |
| mo_eredin_bringer_of_death | 1 | 1 | count agrees |
| mo_eredin_commander_of_the_red_riders | 1 | 1 | count agrees |
| mo_eredin_destroyer_of_worlds | 1 | 1 | count agrees |
| mo_eredin_king_of_the_wild_hunt | 1 | 1 | count agrees |
| mo_draug | 1 | 1 | count agrees |
| mo_imlerith | 1 | 1 | count agrees |
| mo_crone_brewess | 1 | 1 | count agrees |
| mo_crone_weavess | 1 | 1 | count agrees |
| mo_crone_whispess | 1 | 1 | count agrees |
| mo_fiend | 1 | 1 | count agrees |
| mo_forktail | 1 | 1 | count agrees |
| mo_frightener | 1 | 1 | count agrees |
| mo_griffin | 1 | 1 | count agrees |
| mo_plague_maiden | 1 | 1 | count agrees |
| mo_vampire_katakan | 1 | 1 | count agrees |
| mo_werewolf | 1 | 1 | count agrees |
| mo_arachas | 3 | 3 | count agrees |
| mo_botchling | 1 | 1 | count agrees |
| mo_vampire_bruxa | 1 | 1 | count agrees |
| mo_vampire_ekimmara | 1 | 1 | count agrees |
| mo_vampire_fleder | 1 | 1 | count agrees |
| mo_vampire_garkain | 1 | 1 | count agrees |
| mo_foglet | 1 | 1 | count agrees |
| mo_nekker | 3 | 3 | count agrees |
| mo_ghoul | 3 | 3 | count agrees |
| mo_leshen | 1 | 1 | count agrees |
| mo_toad | 1 | 1 | count agrees |
| mo_grave_hag | 1 | 1 | count agrees |
| mo_cockatrice | 1 | 1 | count agrees |
| mo_endrega | 1 | 1 | count agrees |
| mo_gargoyle | 1 | 1 | count agrees |
| mo_wyvern | 1 | 1 | count agrees |
| mo_arachas_behemoth | 1 | 1 | count agrees |
| mo_earth_elemental | 1 | 1 | count agrees |
| mo_fire_elemental | 1 | 1 | count agrees |
| mo_ice_giant | 1 | 1 | count agrees |
| mo_kayran | 1 | 1 | count agrees |
| mo_celaeno_harpy | 1 | 1 | count agrees |
| mo_harpy | 1 | 1 | count agrees |
| sk_crach_an_craite | 1 | 1 | count agrees |
| sk_king_bran | 1 | 1 | count agrees |
| sk_cerys | 1 | 1 | count agrees |
| sk_blueboy_lugos | 1 | 1 | count agrees |
| sk_clan_an_craite_warrior | 3 | 3 | count agrees |
| sk_madman_lugos | 1 | 1 | count agrees |
| sk_berserker | 1 | 1 | count agrees |
| sk_clan_drummond_shield_maiden | 3 | 3 | count agrees |
| sk_clan_heymaey_skald | 1 | 1 | count agrees |
| sk_clan_tordarroch_armorsmith | 1 | 1 | count agrees |
| sk_donar_an_hindar | 1 | 1 | count agrees |
| sk_svanrige | 1 | 1 | count agrees |
| sk_udalryk | 1 | 1 | count agrees |
| sk_birna_bran | 1 | 1 | count agrees |
| sk_kambi | 1 | 1 | count agrees |
| sk_hjalmar | 1 | 1 | count agrees |
| sk_ermion | 1 | 1 | count agrees |
| sk_clan_brokvar_archer | 3 | 3 | count agrees |
| sk_clan_dimun_pirate | 1 | 0 | unmatched |
| sk_light_longship | 3 | 3 | count agrees |
| sk_young_berserker | 3 | 3 | count agrees |
| sk_war_longship | 3 | 3 | count agrees |
| sk_holger_blackhand | 1 | 1 | count agrees |
| sk_draig_bon_dhu | 1 | 1 | count agrees |
| sk_olaf | 1 | 1 | count agrees |
| sk_mardroeme | 3 | 3 | count agrees |
| sk_transformed_vildkaarl | 0 | 0 | unmatched |
| sk_hemdall | 0 | 0 | unmatched |
| sk_transformed_young_vildkaarl | 0 | 0 | unmatched |
| neu_cirilla_fiona_elen_riannon | 1 | 0 | unmatched |
| neu_geralt_of_rivia | 1 | 1 | count agrees |
| neu_triss_merigold | 1 | 1 | count agrees |
| neu_villentretenmerth | 1 | 1 | count agrees |
| neu_vesemir | 1 | 1 | count agrees |
| neu_emiel_regis_rohellec_terzieff | 1 | 1 | count agrees |
| neu_zoltan_chivay | 1 | 1 | count agrees |
| neu_roach | 1 | 0 | unmatched |
| neu_dandelion | 1 | 1 | count agrees |
| neu_mysterious_elf | 1 | 0 | unmatched |
| neu_yennefer_of_vengerberg | 1 | 1 | count agrees |
| neu_gaunter_odimm_darkness | 3 | 3 | count agrees |
| neu_cow | 1 | 1 | count agrees |
| neu_gaunter_odimm | 1 | 1 | count agrees |
| neu_olgierd_von_everec | 1 | 1 | count agrees |
| neu_commanders_horn | 3 | 3 | count agrees |
| neu_decoy | 3 | 3 | count agrees |
| neu_scorch | 3 | 3 | count agrees |
| neu_biting_frost | 3 | 3 | count agrees |
| neu_impenetrable_fog | 3 | 3 | count agrees |
| neu_torrential_rain | 3 | 2 | check count |
| neu_clear_weather | 3 | 2 | check count |
| neu_skellige_storm | 3 | 3 | count agrees |
| neu_bovine_defense_force | 0 | 0 | unmatched |
