import { test, expect } from "vitest";
import { start, act, total, other, type Match } from "./index";
import { deck, valid } from "../cards";
import { choose } from "../bot";
function step(m: Match, index?: number) {
  return act(
    m,
    {
      turn: m.turn,
      side: m.active,
      ...(index === undefined
        ? { kind: "pass" as const }
        : { kind: "play" as const, index }),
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
    total(m.players[winner].hand.slice(0, 2)),
  );
  const r = step(n);
  expect(r.active).toBe(winner);
  expect(r.players[winner]).toMatchObject({ wins: 1, board: [] });
  expect(r.players[winner].discard).toHaveLength(2);
  expect(r.players[winner].hand).toHaveLength(11);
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
        choose(s, m.turn, p.hand, total(p.board) - total(q.board), q.passed),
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
    const index = current.players[side].hand.findIndex((c) =>
      c.eligibleRows.includes(row),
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
