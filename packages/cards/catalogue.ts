import raw from "../../reference/catalogue.json";
import bindings from "./names.json";

// Reference data never constructs a match Card. Only the existing bindings can
// point to playable content, even when an unbound card has familiar abilities.
export const legacyToReference = new Map(
  Object.entries(bindings).map(([id, c]) => [id, c.referenceId]),
);
export const referenceToLegacy = new Map(
  [...legacyToReference].map(([id, ref]) => [ref, id]),
);
export const factionProfiles = [
  { name: "Northern Realms", passive: "round-win-draw" },
  { name: "Nilfgaardian Empire", passive: "win-ties" },
  { name: "Scoia'tael", passive: "choose-opener" },
  { name: "Monsters", passive: "unit-retention" },
  { name: "Skellige", passive: "round-three-revival" },
  { name: "Neutral", passive: null },
].map((profile) => ({
  ...profile,
  leaderIds: raw
    .filter((r) => r.Category === "Leader" && r.Faction === profile.name)
    .map((r) => r.Card_ID),
}));

export const catalogue = raw.map((r) => {
  const referenceId = r.Card_ID;
  const legacyId = referenceToLegacy.get(referenceId);
  const secondary = r.Secondary_Ability === "-" ? null : r.Secondary_Ability;
  const abilities = [r.Primary_Ability, ...(secondary?.split(" + ") ?? [])];
  return {
    referenceId,
    legacyId,
    name: r.Card_Name,
    faction: r.Faction,
    category: r.Category,
    strength: Number(r.Points),
    row: r.Combat_Row,
    hero: r.Is_Hero === "Yes",
    primary: r.Primary_Ability,
    secondary,
    abilities,
    group: r.Group_Or_Link === "-" ? null : r.Group_Or_Link,
    expansion: r.Expansion,
    copies: Number(r.Copies_In_Game),
    collectible: r.Category !== "Token",
    rule: r.Ability_Rule_Text,
    leaderEffect:
      r.Category === "Leader"
        ? {
            key: referenceId,
            ability: r.Primary_Ability,
            target: r.Group_Or_Link,
          }
        : null,
  };
});
export type Entry = (typeof catalogue)[number];
export const capabilityMatrix = [
  ...new Set(catalogue.flatMap((c) => c.abilities)),
]
  .sort()
  .map((ability) => {
    const entries = catalogue.filter((c) => c.abilities.includes(ability));
    const linked = entries.filter(
      (c) =>
        c.legacyId ||
        [
          "sk_hemdall",
          "neu_bovine_defense_force",
          "sk_transformed_vildkaarl",
          "sk_transformed_young_vildkaarl",
        ].includes(c.referenceId),
    ).length;
    return {
      ability,
      total: entries.length,
      linked,
      status: !linked
        ? "Unsupported"
        : linked === entries.length
          ? "Linked"
          : "Partial",
    };
  });
export const unsupported = new Set(
  capabilityMatrix.filter((c) => !c.linked).map((c) => c.ability),
);
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[?']/g, "");
export function matches(card: Entry, query: string) {
  return fold(
    [
      card.name,
      card.referenceId,
      card.legacyId,
      card.faction,
      card.row,
      card.category,
      card.group,
      ...card.abilities,
      card.expansion,
    ].join(" "),
  ).includes(fold(query.trim()));
}
