import { naming, type Row, type Faction } from "../cards";
export const bonuses: Record<Faction, string> = {
  "Northern Realms": "Draw one after an outright win if the match continues.",
  Monsters:
    "Keep a random eligible unit between rounds, including ties and losses.",
  "Nilfgaardian Empire": "Win tied rounds unless both sides are Nilfgaard.",
  "Scoia'tael": "Choose the opening player. In a mirror the coin toss stands.",
  Skellige: "At round three, revive up to two random non-Hero units.",
};
export type LeaderEffect =
  | { kind: "horn" | "burn"; row: Row }
  | { kind: "weather"; row?: Row }
  | {
      kind:
        | "clear"
        | "shuffle"
        | "peek"
        | "tutor"
        | "restore"
        | "steal"
        | "agile"
        | "extra"
        | "cancel"
        | "random"
        | "resist"
        | "spies";
    };
const definitions = [
  {
    id: "solenne",
    faction: "Northern Realms",
    effect: { kind: "horn", row: "Siege" },
    ability:
      "Double friendly Siege units. Requires an ordinary unit and no Horn.",
  },
  {
    id: "cinder",
    faction: "Monsters",
    effect: { kind: "weather" },
    ability: "Play any weather card from your deck, including Clear Weather.",
  },
  {
    id: "ng_emhyr_var_emreis_his_imperial_majesty",
    faction: "Nilfgaardian Empire",
    effect: { kind: "weather", row: "Siege" },
    ability: "Play Torrential Rain from your deck.",
  },
  {
    id: "st_francesca_findabair_the_beautiful",
    faction: "Scoia'tael",
    effect: { kind: "horn", row: "Ranged" },
    ability:
      "Double friendly Ranged units. Requires an ordinary unit and no Horn.",
  },
  {
    id: "sk_king_bran",
    faction: "Skellige",
    effect: { kind: "resist" },
    ability:
      "Always active. Weather halves ordinary base strength, rounded up.",
  },
  {
    id: "nr_foltest_king_of_temeria",
    faction: "Northern Realms",
    effect: { kind: "weather", row: "Ranged" },
    ability: "Play Impenetrable Fog from your deck.",
  },
  {
    id: "nr_foltest_lord_commander_of_the_north",
    faction: "Northern Realms",
    effect: { kind: "clear" },
    ability: "Clear all active weather from both sides.",
  },
  {
    id: "nr_foltest_son_of_medell",
    faction: "Northern Realms",
    effect: { kind: "burn", row: "Ranged" },
    ability:
      "At 10+ enemy Ranged points, destroy the strongest non-Hero units tied there.",
  },
  {
    id: "nr_foltest_the_steel_forged",
    faction: "Northern Realms",
    effect: { kind: "burn", row: "Siege" },
    ability:
      "At 10+ enemy Siege points, destroy the strongest non-Hero units tied there.",
  },
  {
    id: "ng_emhyr_var_emreis_emperor_of_nilfgaard",
    faction: "Nilfgaardian Empire",
    effect: { kind: "peek" },
    ability:
      "Privately inspect up to three random cards from a nonempty opposing hand.",
  },
  {
    id: "ng_emhyr_var_emreis_invader_of_the_north",
    faction: "Nilfgaardian Empire",
    effect: { kind: "random" },
    ability:
      "Both sides revive random eligible units instead of selecting Medic targets. Hand retrieval stays selectable.",
  },
  {
    id: "ng_emhyr_var_emreis_the_relentless",
    faction: "Nilfgaardian Empire",
    effect: { kind: "steal" },
    ability:
      "Choose one non-Hero unit from the opposing discard into your hand.",
  },
  {
    id: "ng_emhyr_var_emreis_the_white_flame",
    faction: "Nilfgaardian Empire",
    effect: { kind: "cancel" },
    ability:
      "Disable the opposing leader for this match. Faction bonuses still apply.",
  },
  {
    id: "st_francesca_findabair_daisy_of_the_valley",
    faction: "Scoia'tael",
    effect: { kind: "extra" },
    ability: "Draw one additional card before opening replacements.",
  },
  {
    id: "st_francesca_findabair_hope_of_the_aen_seidhe",
    faction: "Scoia'tael",
    effect: { kind: "agile" },
    ability:
      "Move friendly Agile units to stronger eligible rows. Ties stay put.",
  },
  {
    id: "st_francesca_findabair_pureblood_elf",
    faction: "Scoia'tael",
    effect: { kind: "weather", row: "Melee" },
    ability: "Play Biting Frost from your deck.",
  },
  {
    id: "st_francesca_findabair_queen_of_dol_blathanna",
    faction: "Scoia'tael",
    effect: { kind: "burn", row: "Melee" },
    ability:
      "At 10+ enemy Close Combat points, destroy the strongest non-Hero units tied there.",
  },
  {
    id: "mo_eredin_breacc_glas_the_treacherous",
    faction: "Monsters",
    effect: { kind: "spies" },
    ability: "Double ordinary Spy strength on both sides.",
  },
  {
    id: "mo_eredin_bringer_of_death",
    faction: "Monsters",
    effect: { kind: "restore" },
    ability:
      "Choose one non-Hero unit to return from your discard to your hand.",
  },
  {
    id: "mo_eredin_commander_of_the_red_riders",
    faction: "Monsters",
    effect: { kind: "horn", row: "Melee" },
    ability:
      "Double friendly Close Combat units. Requires an ordinary unit and no Horn.",
  },
  {
    id: "mo_eredin_destroyer_of_worlds",
    faction: "Monsters",
    effect: { kind: "tutor" },
    ability: "Discard two hand cards to take one chosen card from your deck.",
  },
  {
    id: "sk_crach_an_craite",
    faction: "Skellige",
    effect: { kind: "shuffle" },
    ability:
      "Shuffle both discard piles into their respective decks. Requires a nonempty discard.",
  },
] as const satisfies readonly {
  id: string;
  faction: Faction;
  effect: LeaderEffect;
  ability: string;
}[];
export type LeaderId = (typeof definitions)[number]["id"];
export type Leader = {
  id: LeaderId;
  faction: Faction;
  name: string;
  referenceId: string;
  effect: LeaderEffect;
  ability: string;
  bonus: string;
  passive: boolean;
};
export const leaders: Leader[] = definitions.map((d) => ({
  ...d,
  ...naming(d.id),
  bonus: bonuses[d.faction],
  passive: ["extra", "cancel", "random", "resist", "spies"].includes(
    d.effect.kind,
  ),
}));
export function leaderFor(faction: Faction, id?: LeaderId) {
  const leader = leaders.find(
    (l) => l.faction === faction && (id === undefined || l.id === id),
  );
  if (!leader) throw Error("Leader does not belong to faction");
  return leader;
}
