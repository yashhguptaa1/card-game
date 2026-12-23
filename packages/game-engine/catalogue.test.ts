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
  expect(records.filter((r) => r.playableId)).toHaveLength(31);
  expect(availableCards()).toHaveLength(29);
  for (const item of [...availableCards(), ...leaders]) {
    const reference = byId.get(item.referenceId);
    expect(reference).toMatchObject({
      playableId: item.id,
      Card_Name: item.name,
      Faction: item.faction,
    });
  }
  expect(factions).toEqual(["Northern Realms", "Monsters"]);
  expect(futureFactions).toEqual([
    "Nilfgaardian Empire",
    "Scoia'tael",
    "Skellige",
  ]);
  expect(rowName("Melee")).toBe("Close Combat");
  expect(leaders.map((l) => l.id)).toEqual(["solenne", "cinder"]);
});
test("legacy IDs keep list order, copies, names and gameplay", () => {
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
  expect(loaded.warning).toBe("");
  for (const side of [0, 1] as const) {
    const saved = loaded.decks[side];
    expect(saved.name).toBe(decks[side].name);
    expect(saved.cards.map((c) => c.id)).toEqual(decks[side].ids);
    expect(deck(side).map((c) => c.id)).toEqual(decks[side].ids);
    expect(valid(saved.cards)).toBe(true);
    expect(saved.cards[0].name).toBe(side ? "Botchling" : "Yarpen Zigrin");
    expect(saved.cards[13]).toMatchObject({
      power: 5,
      eligibleRows: ["Siege"],
      abilities: ["Tight Bond"],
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
