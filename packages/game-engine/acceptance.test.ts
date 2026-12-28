import { test, expect } from "vitest";
import { availableCards, starterDeck, valid, factions } from "../cards";
import {
  backupKey,
  storageKey,
  loadDecks,
  saveDecks,
} from "../../apps/web/storage";
import { start } from "./index";
const cards = availableCards();
function store(ids: string[], version = 1) {
  const data = new Map([
    [storageKey, JSON.stringify({ version, decks: [{ name: "Legacy", ids }] })],
  ]);
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}
test("every starter is legal, independent of builder maximums", () => {
  for (const f of factions) {
    const deck = starterDeck(f);
    expect(valid(deck)).toBe(true);
    for (const c of deck)
      expect(deck.filter((x) => x.id === c.id).length).toBeLessThanOrEqual(
        c.limit,
      );
  }
});
test.each([
  "horn",
  "decoy",
  "scorch",
  "clear",
  "fog",
  "rain",
  "frost",
  "kiri",
  "st_havekar_healer",
  "sk_war_longship",
])("three copies of %s are legal, four rejected at deal", (id) => {
  const c = cards.find((x) => x.id === id)!;
  const deck = starterDeck(
    c.faction === "Neutral" ? "Northern Realms" : c.faction,
  )
    .filter((x) => x.id !== id)
    .concat(c, c, c);
  expect(valid(deck)).toBe(true);
  expect(() => start(42, 0, [deck.concat(c), deck])).toThrow("Invalid deck");
});
test("legacy substitutions preserve later reserved copies and back up originals only on save", () => {
  const ids = starterDeck("Northern Realms").map((c) => c.id);
  ids[1] = "mira";
  ids[2] = "mira";
  ids.push("nr_redanian_foot_soldier");
  const storage = store(ids),
    original = storage.getItem(storageKey);
  const { decks, warning } = loadDecks(storage);
  expect(warning).toContain("Legacy");
  expect(decks[0].cards.at(-1)?.id).toBe(ids.at(-1));
  expect(decks[0].cards.filter((c) => c.id === "mira")).toHaveLength(1);
  expect(valid(decks[0].cards)).toBe(true);
  expect(storage.getItem(backupKey)).toBeNull();
  expect(storage.getItem(storageKey)).toBe(original);
  saveDecks(decks, storage);
  expect(storage.getItem(backupKey)).toBe(original);
  expect(loadDecks(storage).warning).toBe("");
  expect(loadDecks(storage).decks[0].cards.map((c) => c.id)).toEqual(
    decks[0].cards.map((c) => c.id),
  );
});
test("only previously legal copies in version one qualify for repairs", () => {
  const ids = starterDeck("Northern Realms").map((c) => c.id);
  expect(loadDecks(store(ids.concat("mira"), 2)).decks).toHaveLength(0);
  expect(
    loadDecks(store(ids.concat("mira", "mira", "mira"))).decks,
  ).toHaveLength(0);
  expect(loadDecks(store(ids.concat("unknown"))).decks).toHaveLength(0);
  expect(loadDecks(store(ids)).decks[0].cards.map((c) => c.id)).toEqual(ids);
});
test("backup write failure never overwrites the source library", () => {
  const storage = store(starterDeck("Monsters").map((c) => c.id)),
    old = storage.getItem(storageKey);
  expect(() =>
    saveDecks(loadDecks(storage).decks, {
      ...storage,
      setItem: () => {
        throw Error("quota");
      },
    }),
  ).toThrow("quota");
  expect(storage.getItem(storageKey)).toBe(old);
});
