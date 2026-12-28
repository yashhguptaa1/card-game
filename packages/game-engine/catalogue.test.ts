import { test, expect } from "vitest";
import records from "../../reference/catalogue.json";
import {
  availableCards,
  deck,
  factions,
  futureFactions,
  rowName,
  valid,
} from "../cards";
import { leaders, start } from "./index";
import { loadDecks } from "../../apps/web/storage";

test("workbook references are unique, inert and separate from playable definitions", () => {
  expect(records).toHaveLength(185);
  const byId = new Map(records.map((r) => [r.Card_ID, r]));
  expect(byId.size).toBe(185);
  expect(byId.has("TOTALS")).toBe(false);
  expect(records.every((r) => !r.available)).toBe(true);
  expect(records.filter((r) => r.playableId)).toHaveLength(181);
  expect(availableCards()).toHaveLength(159);
  for (const item of [...availableCards(), ...leaders]) {
    const reference = byId.get(item.referenceId);
    expect(reference).toMatchObject({
      playableId: item.id,
      Card_Name: item.name,
      Faction: item.faction,
    });
  }
  expect(futureFactions).toEqual([]);
  expect(factions).toEqual([
    "Northern Realms",
    "Monsters",
    "Nilfgaardian Empire",
    "Scoia'tael",
    "Skellige",
  ]);
  expect(rowName("Melee")).toBe("Close Combat");
  expect(leaders).toHaveLength(22);
  expect(leaders.slice(0, 2).map((l) => l.id)).toEqual(["solenne", "cinder"]);
});
test("legacy starter lists migrate excess copies without rewriting storage", () => {
  const old = [
    "mira sora nyra kiri luma nami eira yuna senna iona",
    "rhea asha kora tala fia zuri vera lyra juno vela",
  ];
  const decks = old.map((ids, i) => ({
    name: ["Aurora custom", "Ember custom"][i],
    ids: [
      ...ids
        .split(" ")
        .flatMap((id, j) => Array(j < 3 ? 3 : j < 9 ? 2 : 1).fill(id)),
      ..."wren iris frost fog rain clear horn scorch decoy".split(" "),
    ],
  }));
  const raw = JSON.stringify({ version: 1, decks });
  const loaded = loadDecks({
    getItem: () => raw,
    setItem: () => {
      throw Error("Unexpected rewrite");
    },
  });
  expect(loaded.warning).toContain("Adjusted");
  for (const side of [0, 1] as const) {
    const saved = loaded.decks[side];
    expect(saved.name).toBe(decks[side].name);
    expect(saved.cards.map((c) => c.id)).toEqual(deck(side).map((c) => c.id));
    expect(saved.cards).toHaveLength(decks[side].ids.length);
    expect(valid(saved.cards)).toBe(true);
    expect(saved.cards[0].name).toBe(side ? "Botchling" : "Yarpen Zigrin");
    expect(saved.cards[13]).toMatchObject({
      power: side ? 5 : 8,
      eligibleRows: ["Siege"],
      abilities: side ? [] : ["Tight Bond"],
    });
  }
  for (const a of loaded.decks)
    for (const b of loaded.decks) {
      const m = start(77, 0, [a.cards, b.cards]);
      expect(
        new Set(
          m.players.flatMap((p) =>
            [...p.hand, ...p.pile].map((c) => c.instanceId),
          ),
        ).size,
      ).toBe(62);
    }
});

test("all live units match checked workbook fields and preserve stable groups", () => {
  const units = availableCards().filter((c) => c.type === "unit");
  expect(units).toHaveLength(150);
  for (const c of units) {
    const r = records.find((x) => x.playableId === c.id)!;
    if (c.id !== c.referenceId) {
      expect(r.verification.status).toBe("unit-fields-checked");
      expect(r.verification.sources.length).toBeGreaterThan(0);
    } else expect(c.limit).toBeLessThanOrEqual(r.collectibleCopies);
    expect(c.power).toBe(Number(r.Points));
    expect(c.hero).toBe(r.Is_Hero === "Yes");
    expect(c.eligibleRows).toEqual(
      r.Combat_Row.startsWith("Agile")
        ? ["Melee", "Ranged"]
        : [r.Combat_Row === "Close Combat" ? "Melee" : r.Combat_Row],
    );
    expect(c.abilities).toEqual(
      [r.Primary_Ability, ...r.Secondary_Ability.split(" + ")].filter(
        (a) => !["None", "Hero", "-"].includes(a),
      ),
    );
    if (c.abilities.includes("Muster"))
      expect(c.musterGroup).toBe(r.Group_Or_Link);
  }
  expect(units.find((c) => c.id === "fia")).toMatchObject({
    name: "Wyvern",
    power: 2,
    abilities: [],
    eligibleRows: ["Ranged"],
  });
  expect(units.find((c) => c.id === "luma")).toMatchObject({
    name: "Thaler",
    power: 1,
    abilities: ["Spy"],
    eligibleRows: ["Siege"],
  });
  expect(
    records.every((r) => r.collectibleCopies === Number(r.Copies_In_Game)),
  ).toBe(true);
});
