export const factions = ["Aurora", "Ember"] as const;
export const rows = ["Melee", "Ranged", "Siege"] as const;
export type Row = (typeof rows)[number];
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
const names = [
  "Mira Sora Nyra Kiri Luma Nami Eira Yuna Senna Iona",
  "Rhea Asha Kora Tala Fia Zuri Vera Lyra Juno Vela",
];
export function deck(side: 0 | 1): Card[] {
  const units = (names[side] + " Wren Iris").split(" ").flatMap((name, i) => {
    const rarity = (["common", "rare", "epic", "legendary"] as const)[
      Math.floor(i / 3)
    ];
    const limit = { common: 3, rare: 2, epic: 2, legendary: 1 }[rarity];
    const card: Card = {
      id: name.toLowerCase(),
      name,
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
      id: ["frost", "fog", "rain", "clear", "horn", "scorch", "decoy"][i],
      name: special,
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
  [...deck(0), ...deck(1)].map((card) => [card.id, card]),
);

export function valid(cards: unknown): cards is Card[] {
  if (!Array.isArray(cards)) return false;
  for (const card of cards) {
    if (!card || typeof card !== "object" || Array.isArray(card)) return false;
    const known = catalogue.get(card.id);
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
      !Array.isArray(card.abilities) ||
      card.abilities.length !== known.abilities.length ||
      !known.abilities.every((ability, i) => ability === card.abilities[i])
    )
      return false;
  }
  return (
    cards.filter((c) => c.type === "unit").length >= 22 &&
    cards.filter((c) => c.type === "special").length <= 10 &&
    new Set(cards.map((c) => c.faction).filter((f) => f !== "Neutral")).size ===
      1 &&
    cards.every((c) => cards.filter((x) => x.id === c.id).length <= c.limit)
  );
}
