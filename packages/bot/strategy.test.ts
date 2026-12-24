import { expect, test } from "vitest";
import { deck } from "../cards";
import {
  act,
  start,
  confirmOpening,
  total,
  other,
  type Side,
  type Player,
} from "../game-engine";
import {
  choose,
  publicField,
  ownView,
  levels,
  mulligan,
  type Level,
} from "./index";
import * as baseline from "./baseline";

function duel(seed: number, side: Side, level: Level, times: number[]) {
  let m = start(seed, 0, [deck(seed % 2 ? 1 : 0), deck(seed % 4 < 2 ? 0 : 1)]);
  for (const s of [0, 1] as const) {
    const p = m.players[s];
    m = confirmOpening(
      m,
      s,
      s === side
        ? mulligan(p.hand, p.pile.length, level)
        : baseline.mulligan(p.hand, p.pile.length),
      m.seed,
      0,
    );
  }
  while (m.result === null && m.turn < 90) {
    const s = m.active,
      p = m.players[s],
      q = m.players[other(s)];
    const before = performance.now();
    const action =
      s === side
        ? choose(s, m.turn, ownView(p), publicField(q, q.hand.length), level)
        : baseline.choose(
            s,
            m.turn,
            p.hand,
            total(p.board, p) - total(q.board, q),
            q.passed,
            p,
            baseline.publicField(q),
          );
    if (s === side) times.push(performance.now() - before);
    const next = act(m, action, 0).state;
    if (next.turn !== m.turn + 1)
      throw Error("Illegal action " + JSON.stringify(action));
    m = next;
  }
  expect(m.result).not.toBeNull();
  return m.result;
}
for (const level of levels)
  test(
    level + " vs Milestone 7, paired seats",
    () => {
      const times: number[] = [];
      let wins = 0,
        draws = 0;
      for (let seed = 40; seed < 120; seed++)
        for (const side of [0, 1] as const) {
          const result = duel(seed, side, level, times);
          if (result === side) wins++;
          if (result === "draw") draws++;
        }
      times.sort((a, b) => a - b);
      console.log(level, {
        wins,
        draws,
        losses: 160 - wins - draws,
        decisions: times.length,
        median: times[Math.floor(times.length / 2)],
        p95: times[Math.floor(times.length * 0.95)],
        max: times.at(-1),
      });
    },
    30000,
  );

function setup() {
  const [p, q] = start(3, 0).players;
  p.hand = [];
  p.pile = [];
  q.hand = [];
  return { p, q };
}
function decide(p: Player, q: Player, level: Level = "Normal") {
  return choose(0, 4, ownView(p), publicField(q, 5), level);
}
const card = (id: string) => deck(0).find((c) => c.id === id)!;
const unit = (id: string) => ({ ...card(id), row: "Melee" as const });
test("secure pass and cheapest winning play after opponent passes", () => {
  const { p, q } = setup();
  p.hand = [card("iona"), card("mira")];
  q.passed = true;
  for (const level of ["Normal", "Hard"] as const)
    expect(decide(p, q, level)).toMatchObject({ kind: "play", index: 1 });
  p.board = [unit("mira")];
  for (const level of levels) expect(decide(p, q, level).kind).toBe("pass");
});
test("preserve cards with a round in hand but fight elimination", () => {
  const { p, q } = setup();
  p.wins = 1;
  p.hand = [card("nami")];
  q.board = [unit("eira"), unit("mira")];
  expect(decide(p, q).kind).toBe("pass");
  q.wins = 1;
  expect(decide(p, q).kind).toBe("play");
});
test("leader beats duplicate Horn and Scorch removes strongest opposing units", () => {
  const { p, q } = setup();
  p.board = [{ ...card("senna"), row: "Siege" }];
  p.hand = [card("horn")];
  expect(decide(p, q)).toMatchObject({ kind: "leader", row: "Siege" });
  p.board = [];
  p.hand = [card("scorch"), card("mira")];
  q.board = [unit("eira"), unit("eira")];
  expect(decide(p, q)).toMatchObject({ kind: "play", index: 0 });
});
test("weather, Spy, Medic, Muster and Decoy opportunities", () => {
  const { p, q } = setup();
  p.used = true;
  p.hand = [card("frost"), card("mira")];
  q.board = [unit("eira"), unit("eira")];
  expect(decide(p, q)).toMatchObject({ index: 0 });
  q.board = [];
  p.pile = [deck(1)[6], deck(1)[6]];
  p.hand = [card("luma"), card("mira")];
  expect(decide(p, q)).toMatchObject({ index: 0 });
  p.hand = [deck(1)[6], card("eira")];
  expect(decide(p, q)).toMatchObject({ index: 0 });
  p.hand = [card("yuna")];
  p.discard = [card("eira"), card("mira")];
  expect(decide(p, q)).toMatchObject({
    revival: JSON.stringify([{ index: 0, row: "Melee" }]),
  });
  p.hand = [card("decoy")];
  p.board = [unit("yuna")];
  expect(decide(p, q)).toMatchObject({ target: 0 });
});
test("hidden identities and future order cannot change a decision", () => {
  const [p, q] = start(13, 0).players;
  for (const level of levels) {
    const first = decide(p, q, level);
    p.pile.reverse();
    q.hand = deck(1).slice(10, 20);
    q.pile.reverse();
    expect(decide(p, q, level)).toEqual(first);
  }
});

test("strategic mulligan protects Spy and returns duplicate Muster", () => {
  const hand = [
    card("luma"),
    deck(1)[6],
    deck(1)[6],
    card("clear"),
    card("scorch"),
  ];
  expect(mulligan(hand, 2, "Normal")).toEqual([2, 3]);
  expect(mulligan(hand, 0, "Hard")).toEqual([]);
});
test("Hard looks past an exposed high-strength play and returns a legal choice", () => {
  const { p, q } = setup();
  p.hand = [card("mira"), card("iona"), card("sora")];
  p.used = true;
  const action = decide(p, q, "Hard");
  expect(action.kind).toBe("play");
  expect(decide(p, q, "Hard")).toEqual(action);
});

test("Hard keeps a lead against the possible Clear Weather reply", () => {
  const m = start(8, 0);
  m.phase = "playing";
  m.deadline = 60000;
  m.active = 0;
  const [p, q] = m.players;
  p.used = true;
  p.hand = [card("frost"), card("iona")];
  p.board = deck(0)
    .filter((c) => c.id === "nyra")
    .slice(0, 2)
    .map((c) => ({ ...c, row: "Siege" }));
  q.hand = [];
  q.pile = [card("clear")];
  q.discard = [card("rain"), card("fog"), card("frost")];
  q.board = deck(1)
    .filter((c) => c.id === "rhea" || c.id === "vera")
    .slice(0, 4)
    .map((c) => ({ ...c, row: "Melee" }));
  // Existing fog keeps Cinder available even before the Frost play.
  p.weather = ["Ranged"];
  q.weather = ["Ranged"];
  function afterReply(level: Level) {
    const action = choose(0, 0, ownView(p), publicField(q, 0), level);
    const first = act(m, action, 1).state;
    expect(first.active).toBe(1);
    const reply = act(
      first,
      {
        side: 1,
        turn: 1,
        kind: "leader",
        leader: "cinder",
        weatherId: "clear",
      },
      2,
    ).state;
    expect(reply.players[1].used).toBe(true);
    const [a, b] = reply.players;
    return { action, lead: total(a.board, a) - total(b.board, b) };
  }
  expect(afterReply("Normal")).toMatchObject({
    action: { index: 0 },
    lead: -5,
  });
  expect(afterReply("Hard")).toMatchObject({ action: { index: 1 }, lead: 5 });
});

test("bounded Medic search considers a chain at the end of a large discard", () => {
  const { p, q } = setup();
  p.used = true;
  p.hand = [card("yuna")];
  p.discard = [...deck(0).slice(0, 11), card("mira"), card("yuna")];
  const move = decide(p, q);
  if (move.kind !== "play") throw Error("Expected Medic");
  const path = JSON.parse(move.revival!);
  expect(path).toHaveLength(2);
  expect(path[0].index).toBe(12);
});
