import { test, expect } from "vitest";
import { factions, starterDeck, valid, type Faction } from "../cards";
import { choose, levels, ownView, publicField, chooseStarter } from "../bot";
import { loadDecks, saveDecks } from "../../apps/web/storage";
import {
  act,
  confirmOpening,
  start,
  openingChooser,
  other,
  leaderOptions,
  total,
  type Match,
  type Side,
} from "./index";
const [north, monsters, empire, elves, isles] = factions;
function opening(a: Faction, b: Faction, seed = 17, first?: Side) {
  let m = start(seed, 0, [starterDeck(a), starterDeck(b)]);
  for (const side of [0, 1] as const) {
    const who = openingChooser(m);
    m = confirmOpening(
      m,
      side,
      [],
      m.seed,
      0,
      m.players[side].leader,
      who === side
        ? (first ?? chooseStarter(side, m.players[side].hand))
        : undefined,
    );
  }
  return m;
}
function pass(m: Match) {
  return act(m, { side: m.active, turn: m.turn, kind: "pass" }, 1).state;
}
function finishRound(m: Match) {
  return pass(pass(m));
}
test("all five starter lists are legal and round trip unchanged", () => {
  let raw = "";
  const store = {
    getItem: () => raw,
    setItem: (_: string, s: string) => {
      raw = s;
    },
  };
  const decks = factions.map((name) => ({ name, cards: starterDeck(name) }));
  for (const { cards } of decks) {
    expect(valid(cards)).toBe(true);
    expect(
      cards.filter((c) => c.type === "unit").length,
    ).toBeGreaterThanOrEqual(22);
    expect(cards.filter((c) => c.special).length).toBeLessThanOrEqual(10);
  }
  saveDecks(decks, store);
  expect(loadDecks(store).decks.map((d) => d.cards.map((c) => c.id))).toEqual(
    decks.map((d) => d.cards.map((c) => c.id)),
  );
});
test("sole Nilfgaard takes tied rounds on either side, mirrors tie normally", () => {
  for (const side of [0, 1] as const) {
    const m = finishRound(
      opening(side ? north : empire, side ? empire : north),
    );
    expect(m.players[side].wins).toBe(1);
    expect(m.players[other(side)].wins).toBe(0);
    expect(m.starter).toBe(side);
    expect(finishRound(m).result).toBe(side);
  }
  expect(
    finishRound(opening(empire, empire)).players.map((p) => p.wins),
  ).toEqual([1, 1]);
});
test("only a sole Scoia'tael player may choose once before timer starts", () => {
  const m = start(12, 0, [starterDeck(elves), starterDeck(north)]);
  expect(confirmOpening(m, 0, [], m.seed, 1)).toBe(m);
  expect(confirmOpening(m, 1, [], m.seed, 1, m.players[1].leader, 1)).toBe(m);
  const n = confirmOpening(m, 0, [], m.seed, 1, m.players[0].leader, 1);
  expect(n.deadline).toBeNull();
  expect(confirmOpening(n, 0, [], n.seed, 2, n.players[0].leader, 0)).toBe(n);
  expect(confirmOpening(n, 1, [], n.seed, 3)).toMatchObject({
    active: 1,
    starter: 1,
    deadline: 60003,
  });
  expect(openingChooser(opening(elves, elves))).toBeNull();
  expect(opening(north, elves, 12, 0).active).toBe(0);
});
test.each([0, 1, 3])(
  "round three draws without replacement from %i ordinary units",
  (count) => {
    const m = opening(isles, isles);
    m.history = [[10, 0]];
    m.players[0].wins = 1;
    for (const p of m.players) {
      const cards = starterDeck(isles);
      p.discard = [
        cards.find((c) => c.hero)!,
        cards.find((c) => c.special)!,
        ...cards
          .filter((c) => !c.hero && !c.special && !c.musterGroup)
          .slice(0, count),
      ];
    }
    m.players[1].board = [
      { ...starterDeck(isles).find((c) => c.hero)!, row: "Melee" },
    ];
    const n = finishRound(m);
    expect(n).toEqual(finishRound(m));
    for (const p of n.players) {
      expect(p.board).toHaveLength(Math.min(2, count));
      expect(p.board.every((c) => !c.hero && !c.special)).toBe(true);
      expect(p.discard.some((c) => c.hero)).toBe(true);
    }
    expect(pass(n).players[0].board).toEqual(n.players[0].board);
  },
);
test("no revival on an empty discard or a final second round", () => {
  const m = opening(isles, north);
  m.history = [[1, 0]];
  m.players[0].wins = 1;
  m.players[1].board = [{ ...starterDeck(north)[0], row: "Melee" }];
  expect(finishRound(m).players[0].board).toHaveLength(0);
  m.players[0].wins = 0;
  m.players[1].wins = 1;
  m.players[0].discard = [starterDeck(isles)[0]];
  const n = finishRound(m);
  expect(n.result).toBe(1);
  expect(n.bonuses).toEqual([]);
});
test("new leaders restrict targeting and apply actual effects", () => {
  const m = opening(empire, elves);
  const [a, b] = m.players;
  a.pile = starterDeck(empire);
  m.active = 0;
  expect(leaderOptions(0, a).map((c) => c.weatherId)).toEqual(["rain"]);
  const n = act(
    m,
    { kind: "leader", turn: 0, side: 0, leader: a.leader, weatherId: "rain" },
    1,
  ).state;
  expect(n.players.map((p) => p.weather)).toEqual([["Siege"], ["Siege"]]);
  b.board = [
    { ...starterDeck(elves).find((c) => c.id === "st_milva")!, row: "Ranged" },
  ];
  expect(leaderOptions(1, b).map((c) => c.row)).toEqual(["Ranged"]);
  m.active = 1;
  const doubled = act(
    m,
    { kind: "leader", turn: 0, side: 1, leader: b.leader, row: "Ranged" },
    1,
  ).state.players[1];
  expect(total(doubled.board, doubled)).toBe(20);
  const p = opening(isles, north).players[0];
  p.weather = ["Melee"];
  p.board = [
    { ...starterDeck(isles).find((c) => c.id === "wren")!, row: "Melee" },
  ];
  expect(total(p.board, p)).toBe(3);
  expect(leaderOptions(0, p)).toHaveLength(0);
});
test.each(levels)(
  "%s CPU completes all 25 ordered matchups and conserves every ID",
  (level) => {
    for (const [i, a] of factions.entries())
      for (const [j, b] of factions.entries()) {
        let m = opening(a, b, 100 + i * 5 + j);
        const ids = (s: Match) =>
          s.players
            .flatMap((p) =>
              [...p.board, ...p.hand, ...p.discard, ...p.pile].map(
                (c) => c.instanceId,
              ),
            )
            .sort();
        const initial = ids(m);
        expect(new Set(initial).size).toBe(initial.length);
        while (m.result === null && m.turn < 100) {
          const s = m.active,
            q = m.players[other(s)];
          const action = choose(
            s,
            m.turn,
            ownView(m.players[s]),
            publicField(q, q.hand.length),
            level,
          );
          const next = act(m, action, 1).state;
          expect(next.turn).toBe(m.turn + 1);
          expect(ids(next)).toEqual(initial);
          m = next;
        }
        expect(m.result).not.toBeNull();
      }
  },
  30000,
);

test("all CPU levels pass on a secured Nilfgaard tie", () => {
  const m = opening(empire, north);
  const [a, b] = m.players;
  b.passed = true;
  for (const level of levels)
    expect(
      choose(0, 0, ownView(a), publicField(b, b.hand.length), level).kind,
    ).toBe("pass");
});
test("round-three relief includes newly discarded units and cannot repeat", () => {
  const m = opening(isles, north);
  m.history = [[1, 0]];
  m.players[0].wins = 1;
  const card = starterDeck(isles).find((c) => c.id === "sk_blueboy_lugos")!;
  m.players[0].board = [{ ...card, row: "Melee" }];
  m.players[1].board = [
    { ...starterDeck(north).find((c) => c.hero)!, row: "Melee" },
  ];
  const n = finishRound(m);
  expect(n.players[0].board.map((c) => c.instanceId)).toEqual([
    card.instanceId,
  ]);
  expect(n.players[0].discard).toEqual([]);
  const stale = act(n, { side: n.active, kind: "pass", turn: m.turn }, 1);
  expect(stale.state).toBe(n);
});
