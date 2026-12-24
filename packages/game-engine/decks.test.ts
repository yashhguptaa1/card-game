import { test, expect } from "vitest";
import { deck, valid, deckErrors } from "../cards";
import { start, confirmOpening, act, leaderOptions, type Side } from "./index";
import { loadDecks, saveDecks } from "../../apps/web/storage";
test("validation at deal rejects tampering and illegal lists", () => {
  const cards = deck(0);
  expect(valid(cards.slice(2))).toBe(true);
  expect(deckErrors(cards.slice(3)).join()).toContain("22");
  expect(deckErrors([...cards, ...cards.slice(-4)]).join()).toContain("10");
  for (const bad of [
    cards.slice(3),
    [...cards, cards[0]],
    [...cards, deck(1)[0]],
    ...[
      { power: 100 },
      { owner: 1 },
      { id: "unknown" },
      { abilities: null },
      { limit: 10 },
    ].map((change) => [{ ...cards[0], ...change }, ...cards.slice(1)]),
  ]) {
    expect(valid(bad)).toBe(false);
    expect(() => start(1, 0, [cards, bad as typeof cards])).toThrow(
      "Invalid deck",
    );
  }
});
test("saved decks use IDs and recover independently", () => {
  let raw = "";
  const store = {
    getItem: () => raw,
    setItem: (_: string, s: string) => {
      raw = s;
    },
  };
  saveDecks([{ name: "North", cards: deck(1) }], store);
  expect(raw).not.toContain("power");
  const parsed = JSON.parse(raw);
  parsed.decks.push({ name: "Unknown", ids: ["bad"] }, null);
  raw = JSON.stringify(parsed);
  const read = loadDecks(store);
  expect(read.decks).toHaveLength(1);
  expect(valid(read.decks[0].cards)).toBe(true);
  expect(read.warning).toBeTruthy();
  for (const damaged of [
    "{",
    "null",
    '{"version":0,"decks":[]}',
    '{"version":1,"decks":{}}',
  ]) {
    raw = damaged;
    expect(loadDecks(store).decks).toEqual([]);
    expect(loadDecks(store).warning).toBeTruthy();
  }
});
for (const a of [0, 1] as const)
  for (const b of [0, 1] as const) {
    test(
      "orientation " +
        a +
        " / " +
        b +
        " uses faction leaders, ownership and bonuses",
      () => {
        const first = start(17, 0, [deck(a).slice(1), deck(b).slice(1)]);
        const game = confirmOpening(
          confirmOpening(first, 0, [], first.seed, 0),
          1,
          [],
          first.seed,
          0,
        );
        const ids = game.players.flatMap((p) =>
          [...p.hand, ...p.pile].map((c) => c.instanceId),
        );
        expect(new Set(ids).size).toBe(60);
        for (const side of [0, 1] as Side[]) {
          const player = game.players[side];
          const faction = side === 0 ? a : b;
          expect(player.leader).toBe(faction ? "cinder" : "solenne");
          const at = player.pile.findIndex(
            (c) =>
              c.type === "unit" &&
              !c.hero &&
              !c.abilities.includes("Spy") &&
              (faction || c.eligibleRows[0] === "Siege"),
          );
          const [card] = player.pile.splice(at, 1);
          player.board = [{ ...card, row: card.eligibleRows[0] }];
          player.weather = ["Melee"];
          expect(leaderOptions(side, player)[0].label).toContain(
            faction ? "Play" : "Double",
          );
        }
        for (const winner of [0, 1] as const) {
          const m = structuredClone(game);
          m.players[winner].board[0].power = 30;
          for (const p of m.players) p.weather = [];
          const pass = (s: typeof m) =>
            act(s, { side: s.active, turn: s.turn, kind: "pass" }, 0).state;
          const next = pass(pass(m));
          next.players.forEach((p, i) => {
            expect(p.board.length).toBe(p.faction === "Monsters" ? 1 : 0);
            expect(p.hand.length).toBe(
              p.faction === "Northern Realms" && i === winner ? 11 : 10,
            );
            expect(
              [...p.board, ...p.hand, ...p.discard, ...p.pile].every((c) =>
                c.instanceId?.startsWith(i + "-"),
              ),
            ).toBe(true);
          });
        }
      },
    );
  }
