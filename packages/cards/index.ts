import bindings from "./names.json";
export const factions = ["Northern Realms", "Monsters"] as const;
export const futureFactions = [
  "Nilfgaardian Empire",
  "Scoia'tael",
  "Skellige",
] as const;
export function naming(id: string) {
  if (!Object.hasOwn(bindings, id))
    throw Error("Missing catalogue reference for " + id);
  return bindings[id as keyof typeof bindings];
}
export type Faction = (typeof factions)[number];
export const rows = ["Melee", "Ranged", "Siege"] as const;
export type Row = (typeof rows)[number];
export function rowName(row: Row) {
  return row === "Melee" ? "Close Combat" : row;
}
export const weatherNames = {
  Melee: "Biting Frost",
  Ranged: "Impenetrable Fog",
  Siege: "Torrential Rain",
};
const specials = [
  "Biting Frost",
  "Impenetrable Fog",
  "Torrential Rain",
  "Clear Weather",
  "Commander's Horn",
  "Scorch",
  "Decoy",
] as const;
export type Card = {
  special?: (typeof specials)[number];
  id: string;
  referenceId: string;
  name: string;
  faction: (typeof factions)[number] | "Neutral";
  power: number;
  eligibleRows: Row[];
  type: "unit" | "special";
  rarity: "common" | "rare" | "epic" | "legendary";
  limit: number;
  hero: boolean;
  instanceId?: string;
  musterGroup?: string;
  bondGroup?: string;
  abilities: (
    "Spy" | "Medic" | "Muster" | "Tight Bond" | "Morale Boost" | "Agile"
  )[];
};
const unitIds = [
  "mira sora nyra kiri luma nami eira yuna senna iona",
  "rhea asha kora tala fia zuri vera lyra juno vela",
];
const specialIds = ["frost", "fog", "rain", "clear", "horn", "scorch", "decoy"];
export function deck(side: 0 | 1) {
  return starterDeck(factions[side]);
}
export function starterDeck(faction: Faction): Card[] {
  const side = factions.indexOf(faction);
  const units = (unitIds[side] + " wren iris").split(" ").flatMap((id, i) => {
    const rarity = (["common", "rare", "epic", "legendary"] as const)[
      Math.floor(i / 3)
    ];
    const limit = { common: 3, rare: 2, epic: 2, legendary: 1 }[rarity];
    const card: Card = {
      id,
      ...naming(id),
      rarity,
      limit,
      hero: i === 9,
      bondGroup:
        i === 5 ? ["aurora-battery", "ember-battery"][side] : undefined,
      musterGroup:
        i === 2 ? ["aurora-scouts", "ember-scouts"][side] : undefined,
      abilities:
        i === 2
          ? ["Muster"]
          : i === 4
            ? ["Spy"]
            : i === 7
              ? ["Medic"]
              : i === 5
                ? ["Tight Bond"]
                : i === 3
                  ? ["Morale Boost"]
                  : i === 1
                    ? ["Agile"]
                    : [],
      faction: i >= 10 ? "Neutral" : factions[side],
      type: "unit",
      eligibleRows: i === 1 ? ["Melee", "Ranged"] : [rows[i % rows.length]],
      power: [3, 6, 4, 7, 2, 5, 8, 4, 6, 9, 5, 7][i],
    };
    return Array<Card>(limit).fill(card);
  });
  const cards = units.concat(
    specials.map((special, i): Card => ({
      id: specialIds[i],
      ...naming(specialIds[i]),
      special,
      type: "special",
      eligibleRows: [],
      power: 0,
      hero: false,
      abilities: [],
      limit: 1,
      rarity: "rare",
      faction: "Neutral",
    })),
  );
  return cards.map((card, index) => ({
    ...card,
    instanceId: side + "-" + index,
  }));
}
const catalogue = new Map(
  factions.flatMap(starterDeck).map((card) => [card.id, card]),
);

export function availableCards(): Card[] {
  return structuredClone([...catalogue.values()]).map(
    ({ instanceId, ...card }) => card,
  );
}
export function factionOf(cards: Card[]): Faction {
  const faction = cards.find((c) => c.faction !== "Neutral")?.faction;
  if (!faction || faction === "Neutral") throw new Error("Choose a faction");
  return faction;
}
export function deckErrors(cards: Card[]) {
  const errors: string[] = [];
  const units = cards.filter((c) => c.type === "unit").length;
  if (units < 22)
    errors.push("Add " + (22 - units) + " more units (22 minimum).");
  if (cards.length - units > 10)
    errors.push("Remove specials above the limit of 10.");
  const factionsUsed = new Set(
    cards.map((c) => c.faction).filter((f) => f !== "Neutral"),
  );
  if (factionsUsed.size !== 1)
    errors.push("Choose units from one faction plus Neutral.");
  const counts = new Map<string, number>();
  for (const card of cards) {
    const count = (counts.get(card.id) ?? 0) + 1;
    counts.set(card.id, count);
    if (count === card.limit + 1)
      errors.push(card.name + " exceeds its limit of " + card.limit + ".");
  }
  return errors;
}
export function valid(cards: unknown): cards is Card[] {
  if (!Array.isArray(cards)) return false;
  for (const card of cards) {
    if (!card || typeof card !== "object" || Array.isArray(card)) return false;
    const known = catalogue.get(card.id);
    if (
      Object.keys(card).some(
        (key) => key !== "instanceId" && (!known || !Object.hasOwn(known, key)),
      )
    )
      return false;
    if (
      !known ||
      known.special !== card.special ||
      known.type !== card.type ||
      known.limit !== card.limit ||
      known.faction !== card.faction ||
      known.hero !== card.hero ||
      known.musterGroup !== card.musterGroup ||
      known.bondGroup !== card.bondGroup ||
      known.power !== card.power ||
      !Array.isArray(card.eligibleRows) ||
      known.eligibleRows.length !== card.eligibleRows.length ||
      known.eligibleRows.some((row, i) => row !== card.eligibleRows[i]) ||
      known.rarity !== card.rarity ||
      known.name !== card.name ||
      known.referenceId !== card.referenceId ||
      !Array.isArray(card.abilities) ||
      card.abilities.length !== known.abilities.length ||
      !known.abilities.every((ability, i) => ability === card.abilities[i])
    )
      return false;
  }
  return deckErrors(cards).length === 0;
}
