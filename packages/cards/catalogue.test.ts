import { expect, test } from "vitest";
import {
  catalogue,
  legacyToReference,
  referenceToLegacy,
  factionProfiles,
  matches,
  unsupported,
} from "./catalogue";
import { availableCards, valid, deck } from "./index";
import { leaders } from "../game-engine";
import { loadDecks } from "../../apps/web/storage";
test("all references have distinct IDs, typed values and source categories", () => {
  expect(catalogue).toHaveLength(185);
  expect(new Set(catalogue.map((c) => c.referenceId)).size).toBe(185);
  for (const [category, count] of Object.entries({
    Unit: 150,
    Leader: 22,
    Special: 4,
    Weather: 5,
    Token: 4,
  }))
    expect(catalogue.filter((c) => c.category === category)).toHaveLength(
      count,
    );
  expect(catalogue.filter((c) => c.collectible)).toHaveLength(181);
  expect(catalogue.filter((c) => c.hero)).toHaveLength(25);
  for (const c of catalogue) {
    expect(c.referenceId).toMatch(/^[a-z0-9_]+$/);
    expect(Number.isInteger(c.strength) && Number.isInteger(c.copies)).toBe(
      true,
    );
    expect(c.copies > 0).toBe(c.collectible);
    expect(Boolean(c.leaderEffect)).toBe(c.category === "Leader");
    expect(c.abilities).not.toContain("nan");
  }
  expect(
    factionProfiles.map(
      (f) => catalogue.filter((c) => c.faction === f.name).length,
    ),
  ).toEqual([30, 34, 28, 40, 29, 24]);
  expect(factionProfiles.flatMap((f) => f.leaderIds)).toHaveLength(22);
});
test("legacy links are reversible and do not grant deck eligibility", () => {
  expect(legacyToReference.size).toBe(176);
  expect(referenceToLegacy.size).toBe(176);
  expect(catalogue.filter((c) => c.legacyId)).toHaveLength(176);
  for (const c of [...availableCards(), ...leaders]) {
    expect(legacyToReference.get(c.id)).toBe(c.referenceId);
    expect(referenceToLegacy.get(c.referenceId)).toBe(c.id);
  }
  const ids = deck(0).map((c) => c.id);
  const raw = JSON.stringify({
    version: 1,
    decks: [
      { name: "Original", ids },
      { name: "Unlinked", ids: [...ids, "sk_cerys"] },
    ],
  });
  const saved = loadDecks({
    getItem: () => raw,
    setItem: () => {
      throw Error("unexpected write");
    },
  });
  expect(saved.decks.map((d) => d.cards.map((c) => c.id))).toEqual([ids]);
  expect(saved.warning).toBeTruthy();
  expect(
    valid([...deck(0), catalogue.find((c) => c.referenceId === "sk_cerys")]),
  ).toBe(false);
});
test("unavailable compound abilities, token links and reference searches remain visible", () => {
  const c = catalogue.find((x) => x.referenceId === "sk_cerys")!;
  expect(c.legacyId).toBe("sk_cerys");
  expect(unsupported.has("Muster (Shield Maidens)")).toBe(false);
  expect(matches(c, "shield maidens")).toBe(true);
  expect(
    matches(
      catalogue.find((x) => x.faction === "Scoia'tael")!,
      "scoiatael",
    ),
  ).toBe(true);
  expect(
    catalogue.filter((x) => x.category === "Token").every((x) => !x.legacyId),
  ).toBe(true);
  expect(
    catalogue.find((x) => x.referenceId === "mo_kayran")?.abilities,
  ).toEqual(["Hero", "Agile", "Morale Boost"]);
});
