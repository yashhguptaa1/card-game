import { test, expect } from "vitest";
import {
  start as deal,
  confirmOpening,
  act,
  total,
  strength,
  ordinaryTarget,
  other,
  type Match,
} from "./index";
import { deck, valid } from "../cards";
import { choose, mulligan } from "../bot";
function start(seed: number, now: number) {
  const m = deal(seed, now);
  return confirmOpening(
    confirmOpening(m, 0, [], m.seed, now),
    1,
    [],
    m.seed,
    now,
  );
}
function step(m: Match, index?: number) {
  return act(
    m,
    {
      turn: m.turn,
      side: m.active,
      ...(index === undefined
        ? { kind: "pass" as const }
        : {
            kind: "play" as const,
            index,
            row: m.players[m.active].hand[index]?.eligibleRows[0],
          }),
    },
    0,
  ).state;
}
test("starter constraints", () => {
  const a = deck(0);
  expect(valid(a) && valid(deck(1))).toBe(true);
  for (const change of [{ id: "unknown" }, { limit: 99 }, { power: 99 }]) {
    expect(valid([{ ...a[0], ...change }, ...a.slice(1)])).toBe(false);
  }
  expect(valid(a.slice(3))).toBe(false);
  expect(valid([...a, a[0]])).toBe(false);
  expect(valid([...a, deck(1)[0]])).toBe(false);
  expect(
    valid([
      ...a,
      ...Array(11).fill({ ...a[0], type: "special", id: "extra", limit: 11 }),
    ]),
  ).toBe(false);
});
test("only current legal plays and one expiration", () => {
  const m = start(42, 0);
  const a = { side: m.active, turn: 0, kind: "play" as const, index: 0 };
  expect(step(m, -1)).toBe(m);
  expect(act(m, { ...a, side: other(m.active) }, 0).state).toBe(m);
  expect(act(m, { ...a, kind: "timeout" }, 59999).state).toBe(m);
  const next = act(m, a, 60000);
  expect(next.events).toEqual(["timed out"]);
  expect(next.state.players[m.active].passed).toBe(true);
  expect(act(next.state, { ...a, kind: "timeout" }, 120000).state).toBe(
    next.state,
  );
});
test("passing, scoring, discard, carry and winner opens", () => {
  const m = start(1, 0),
    loser = m.active,
    winner = other(loser);
  const n = step(step(step(m), 0), 0);
  expect(n.active).toBe(winner);
  expect(total(n.players[winner].board)).toBe(
    m.players[winner].hand.slice(0, 2).reduce((sum, c) => sum + c.power, 0),
  );
  const r = step(n);
  expect(r.active).toBe(winner);
  expect(r.players[winner]).toMatchObject({ wins: 1, board: [] });
  expect(r.players[winner].discard).toHaveLength(2);
  expect(r.players[winner].hand).toHaveLength(8);
  expect(step(step(step(r, 0)))).toMatchObject({
    result: winner,
    deadline: null,
  });
});
test("ties alternate and end in a draw", () => {
  const m = start(2, 0),
    n = step(step(m));
  expect(n.active).toBe(other(m.active));
  const end = step(step(n));
  expect(end.result).toBe("draw");
  expect(step(end)).toBe(end);
});
test("last card automatically passes", () => {
  let m = step(start(3, 0));
  for (let i = 0; i < 10; i++) m = step(m, 0);
  expect(m.history).toHaveLength(1);
});
test("seeded bot matches finish and conserve cards", () => {
  for (let seed = 0; seed < 80; seed++) {
    let m = start(seed, 0);
    while (m.result === null && m.turn < 60) {
      const s = m.active,
        p = m.players[s],
        q = m.players[other(s)];
      const next = act(
        m,
        choose(
          s,
          m.turn,
          p.hand,
          total(p.board) - total(q.board),
          q.passed,
          p.board,
        ),
        0,
      ).state;
      expect(next.turn).toBe(m.turn + 1);
      m = next;
    }
    expect(m.result).not.toBeNull();
    for (const p of m.players)
      expect(p.hand.length + p.discard.length + p.pile.length).toBe(24);
  }
});

test("all three rows validate placement and score independently", () => {
  const m = start(42, 0),
    side = m.active;
  const p = m.players[side];
  p.hand = deck(side);
  let current = m;
  for (const row of ["Melee", "Ranged", "Siege"] as const) {
    const index = current.players[side].hand.findIndex(
      (c) => c.eligibleRows.length === 1 && c.eligibleRows.includes(row),
    );
    const action = { side, turn: current.turn, kind: "play" as const, index };
    expect(
      act(current, { ...action, row: row === "Melee" ? "Siege" : "Melee" }, 0)
        .state,
    ).toBe(current);
    const power = current.players[side].hand[index].power;
    current = act(current, action, 0).state;
    expect(
      total(current.players[side].board.filter((c) => c.row === row)),
    ).toBe(power);
    if (current.active !== side) current = step(current);
  }
});

test.each([0, 1, 2])("replace %i cards deterministically", (count) => {
  const m = deal(5, 0),
    slots = [0, 1].slice(0, count);
  const first = confirmOpening(m, 0, slots, m.seed, 500);
  expect(first.deadline).toBeNull();
  expect(first).toEqual(confirmOpening(deal(5, 0), 0, slots, m.seed, 500));
  expect(first.players[0].hand).toEqual([
    ...m.players[0].pile.slice(0, count),
    ...m.players[0].hand.slice(count),
  ]);
  expect(confirmOpening(first, 0, [], m.seed, 501)).toBe(first);
  const cpu = m.players[1];
  const picks = mulligan(cpu.hand, cpu.pile.length);
  expect(picks.map((i) => cpu.hand[i].power)).toEqual(
    cpu.hand
      .map((c) => c.power)
      .filter((x) => x <= 4)
      .sort((a, b) => a - b)
      .slice(0, 2),
  );
  const game = confirmOpening(first, 1, picks, m.seed, 900);
  expect(game.deadline).toBe(60900);
  expect(confirmOpening(game, 1, [], m.seed, 910)).toBe(game);
  game.players.forEach((p, i) =>
    expect([...p.hand, ...p.pile].map((c) => c.id).sort()).toEqual(
      deck(i === 0 ? 0 : 1)
        .map((c) => c.id)
        .sort(),
    ),
  );
});
test("reject invalid, stale and unavailable swaps", () => {
  const m = deal(3, 0);
  expect(step(m)).toBe(m);
  for (const ids of [[0, 0], [-1], [10], [1.2], [1, 2, 3]])
    expect(confirmOpening(m, 0, ids, m.seed, 0)).toBe(m);
  expect(confirmOpening(m, 0, [], m.seed + 1, 0)).toBe(m);
  m.players[0].pile.length = 1;
  expect(confirmOpening(m, 0, [1, 2], m.seed, 0)).toBe(m);
  expect(confirmOpening(m, 0, [1], m.seed, 0).players[0].pile).toHaveLength(1);
  m.players[0].pile = [];
  expect(confirmOpening(m, 0, [1], m.seed, 0)).toBe(m);
  expect(confirmOpening(m, 0, [], m.seed, 0).confirmed[0]).toBe(true);
});
test("split rounds carry both hands into round three", () => {
  const m = start(4, 0);
  const second = step(step(step(m, 0)));
  expect(second.players[m.active].hand).toEqual(
    m.players[m.active].hand.slice(1),
  );
  const third = step(step(step(second), 0));
  expect(third.history).toHaveLength(2);
  third.players.forEach((p, i) => {
    expect(p.hand).toEqual(m.players[i].hand.slice(1));
    expect(p.pile).toEqual(m.players[i].pile);
  });
});

test("morale stacks before bond and heroes retain printed strength", () => {
  const unit = (id: string) => ({
    ...deck(0).find((c) => c.id === id)!,
    row: "Siege" as const,
  });
  const bond = unit("nami"),
    morale = unit("kiri"),
    hero = unit("iona");
  expect(total([bond, bond])).toBe(20);
  expect(total([bond, { ...bond, bondGroup: "other" }])).toBe(10);
  expect(total([bond, { ...bond, row: "Melee" }])).toBe(10);
  const board = [bond, bond, morale, morale, hero];
  expect(board.map((_, i) => strength(board, i))).toEqual([14, 14, 8, 8, 9]);
  expect(ordinaryTarget(hero)).toBe(false);
  expect(bond.power).toBe(5);
});
test("Agile needs an eligible choice and CPU prefers a boosted row", () => {
  const m = start(3, 0),
    side = m.active,
    p = m.players[side];
  const agile = deck(side)[3];
  p.hand[0] = agile;
  const play = { side, turn: m.turn, kind: "play" as const, index: 0 };
  expect(act(m, play, 1).state).toBe(m);
  expect(act(m, { ...play, row: "Siege" }, 1).state).toBe(m);
  for (const row of agile.eligibleRows)
    expect(act(m, { ...play, row }, 1).state.players[side].board[0].row).toBe(
      row,
    );
  expect(
    choose(side, 0, [agile], 0, false, [{ ...deck(side)[9], row: "Ranged" }]),
  ).toMatchObject({ row: "Ranged" });
});
test("round awards effective score and discards clean copies", () => {
  let m = step(start(3, 0));
  const side = m.active,
    p = m.players[side];
  p.hand = [deck(side)[13], deck(side)[14], ...p.hand.slice(2)];
  m = step(step(step(m, 0), 0));
  expect(m.history[0][side]).toBe(20);
  expect(m.players[side].board).toEqual([]);
  expect(m.players[side].discard).toEqual(p.hand.slice(0, 2));
});
