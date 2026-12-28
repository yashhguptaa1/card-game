import { test, expect } from "vitest";
import {
  start as deal,
  confirmOpening,
  act,
  total,
  choices,
  strength,
  ordinaryTarget,
  other,
  type Match,
} from "./index";
import { deck, valid, availableCards } from "../cards";
import { choose, mulligan, publicField, ownView } from "../bot";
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
  expect(r.players[winner].hand).toHaveLength(9);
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
test("last card automatically passes without an unused leader", () => {
  let m = step(start(3, 0));
  m.players[m.active].used = true;
  m.players[m.active].hand = deck(m.active)
    .filter((c) => !c.musterGroup && !c.abilities.includes("Spy"))
    .slice(0, 10);
  for (let i = 0; i < 10; i++) m = step(m, 0);
  expect(m.history).toHaveLength(1);
});
test("seeded bot matches finish and conserve cards", () => {
  for (let seed = 0; seed < 80; seed++) {
    const first = deal(seed, 0, [
      deck(seed % 2 === 0 ? 0 : 1),
      deck(seed % 4 < 2 ? 0 : 1),
    ]);
    let m = confirmOpening(
      confirmOpening(first, 0, [], first.seed, 0),
      1,
      [],
      first.seed,
      0,
    );
    while (m.result === null && m.turn < 60) {
      const s = m.active,
        p = m.players[s],
        q = m.players[other(s)];
      const next = act(
        m,
        choose(s, m.turn, ownView(p), publicField(q, q.hand.length)),
        0,
      ).state;
      const ids = next.players.flatMap((player) =>
        [
          ...player.board,
          ...player.hand,
          ...player.pile,
          ...player.discard,
        ].map((c) => c.instanceId),
      );
      expect(ids).toHaveLength(62);
      expect(new Set(ids).size).toBe(62);
      expect(next.turn).toBe(m.turn + 1);
      m = next;
    }
    expect(m.result).not.toBeNull();
    expect(
      m.players.reduce(
        (n, p) => n + p.hand.length + p.discard.length + p.pile.length,
        0,
      ),
    ).toBe(62);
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
      (c) =>
        !c.abilities.length &&
        c.eligibleRows.length === 1 &&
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
  const picks = mulligan(cpu.hand, cpu.pile.length, "Easy");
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
  // Play each faction's Hero so Monsters cannot retain the first winner.
  for (const p of m.players) {
    const pool = p.hand.concat(p.pile);
    const [hero] = pool.splice(
      pool.findIndex((c) => c.hero),
      1,
    );
    p.hand = [hero, ...pool.splice(0, 9)];
    p.pile = pool;
  }
  const second = step(step(step(m, 0)));
  expect(second.players[m.active].hand).toEqual(
    second.players[m.active].faction === "Northern Realms"
      ? m.players[m.active].hand.slice(1).concat(m.players[m.active].pile[0])
      : m.players[m.active].hand.slice(1),
  );
  const third = step(step(step(second), 0));
  expect(third.history).toHaveLength(2);
  third.players.forEach((p, i) => {
    const extra = p.faction === "Northern Realms" ? 1 : 0;
    expect(p.hand).toEqual(
      m.players[i].hand.slice(1).concat(m.players[i].pile.slice(0, extra)),
    );
    expect(p.pile).toEqual(m.players[i].pile.slice(extra));
  });
});

test("morale stacks after bond and heroes retain printed strength", () => {
  const unit = (id: string) => ({
    ...deck(0).find((c) => c.id === id)!,
    row: "Siege" as const,
  });
  const bond = unit("nami"),
    morale = unit("kiri"),
    hero = unit("iona");
  expect(total([bond, bond])).toBe(32);
  expect(total([bond, { ...bond, bondGroup: "other" }])).toBe(16);
  expect(total([bond, { ...bond, row: "Melee" }])).toBe(16);
  const board = [bond, bond, morale, morale, hero];
  expect(board.map((_, i) => strength(board, i))).toEqual([18, 18, 2, 2, 10]);
  expect(ordinaryTarget(hero)).toBe(false);
  expect(bond.power).toBe(8);
});
test("Agile needs an eligible choice and CPU prefers a boosted row", () => {
  const m = start(3, 0),
    side = m.active,
    p = m.players[side];
  const agile = deck(1)[3];
  p.hand[0] = agile;
  const play = { side, turn: m.turn, kind: "play" as const, index: 0 };
  expect(act(m, play, 1).state).toBe(m);
  expect(act(m, { ...play, row: "Siege" }, 1).state).toBe(m);
  for (const row of agile.eligibleRows)
    expect(act(m, { ...play, row }, 1).state.players[side].board[0].row).toBe(
      row,
    );
  expect(
    choose(
      side,
      0,
      {
        ...ownView(p),
        hand: [agile],
        board: [{ ...deck(0)[9], row: "Ranged" }],
        used: true,
      },
      publicField(m.players[other(side)], 10),
    ),
  ).toMatchObject({ row: "Ranged" });
});
test("round awards effective score and discards clean copies", () => {
  let m = step(start(3, 0));
  const side = m.active,
    p = m.players[side];
  p.hand = [deck(0)[13], deck(0)[14], ...p.hand.slice(2)];
  m = step(step(step(m, 0), 0));
  expect(m.history[0][side]).toBe(32);
  expect(m.players[side].board).toHaveLength(1);
  expect(total(m.players[side].board)).toBe(8);
  expect(m.players[side].discard).toHaveLength(1);
  expect(
    new Set(
      [...m.players[side].board, ...m.players[side].discard].map(
        (c) => c.instanceId,
      ),
    ),
  ).toEqual(new Set(p.hand.slice(0, 2).map((c) => c.instanceId)));
});

function scenario() {
  const m = start(275, 0);
  m.active = 0;
  m.players[0].hand = deck(0);
  m.players[1].passed = true;
  return m;
}
function cast(
  m: Match,
  id: string,
  choice: { target?: number; row?: "Melee" | "Ranged" | "Siege" } = {},
) {
  return act(
    m,
    {
      side: 0,
      turn: m.turn,
      kind: "play",
      index: m.players[0].hand.findIndex((c) => c.id === id),
      ...choice,
    },
    100,
  ).state;
}
function placed(id: string, row: "Melee" | "Ranged" | "Siege" = "Melee") {
  return { ...deck(0).find((c) => c.id === id)!, row };
}
test.each(["Melee", "Ranged", "Siege"] as const)(
  "weather on both sides %s",
  (row) => {
    let m = scenario();
    const id = { Melee: "frost", Ranged: "fog", Siege: "rain" }[row];
    for (const p of m.players)
      p.board = [placed("mira", row), placed("iona", row)];
    m.players[0].hand.push(deck(0).find((c) => c.id === id)!);
    m = cast(cast(m, id), id);
    for (const p of m.players) {
      expect(p.weather).toEqual([row]);
      expect(total(p.board, p)).toBe(11);
    }
    const clear = cast(m, "clear");
    for (const p of clear.players) expect(total(p.board, p)).toBe(12);
    const next = step(m);
    for (const p of next.players) expect(p.weather).toEqual([]);
  },
);
test("weather then bond then morale then horn, immune hero and cleanup", () => {
  let m = scenario();
  m.players[0].board = [
    placed("nami"),
    placed("nami"),
    placed("kiri"),
    placed("iona"),
  ];
  m.players[0].hand.push(deck(0)[28]);
  m = cast(cast(m, "frost"), "horn", { row: "Melee" });
  const p = m.players[0];
  expect(p.board.map((_, i) => strength(p.board, i, p))).toEqual([6, 6, 2, 10]);
  expect(cast(m, "horn", { row: "Melee" })).toBe(m);
  expect(step(m).players[0].horns).toEqual([]);
});
test("Scorch takes simultaneous strongest effective ties to owners", () => {
  const m = scenario();
  m.players[0].board = [placed("mira"), placed("iona")];
  m.players[0].horns = ["Melee"];
  m.players[1].board = [
    placed("mira"),
    placed("mira"),
    placed("kiri", "Siege"),
  ];
  m.players[1].horns = ["Melee"];
  const [a, b] = cast(m, "scorch").players;
  expect(a.discard.map((c) => c.id)).toEqual(["scorch", "mira"]);
  expect(b.discard.map((c) => c.id)).toEqual(["mira", "mira"]);
  expect(a.board[0].hero).toBe(true);
  expect(b.board[0].id).toBe("kiri");
});
test("Decoy validates friendly target and returns a clean card", () => {
  const m = scenario();
  m.players[0].board = [placed("iona"), placed("mira")];
  for (const target of [undefined, -1, 0, 2, 1.5])
    expect(cast(m, "decoy", { target })).toBe(m);
  const p = cast(m, "decoy", { target: 1 }).players[0];
  expect(p.hand.at(-1)).toEqual(deck(0)[0]);
  expect(p.board[1]).toMatchObject({ id: "decoy", row: "Melee", power: 0 });
  expect(p.hand.length).toBe(m.players[0].hand.length);
});

test("rejects missing abilities on an otherwise valid unit", () => {
  const [first, ...rest] = deck(0);
  const { abilities, ...missing } = first;
  expect(valid([missing, ...rest])).toBe(false);
});

test.each([
  { abilities: null },
  { abilities: "" },
  { abilities: { length: 0 } },
  { abilities: ["Agile"] },
  { eligibleRows: null },
  { eligibleRows: "Melee" },
  { eligibleRows: ["Siege"] },
  { hero: true },
  { faction: "Neutral" },
])("rejects altered card fields %j", (change) => {
  const [first, ...rest] = deck(0);
  expect(valid([{ ...first, ...change }, ...rest])).toBe(false);
});

test("rejects malformed decks and entries before reading card fields", () => {
  const rest = deck(0).slice(1);
  for (const value of [null, undefined, 12, "card", {}]) {
    expect(valid(value)).toBe(false);
    expect(valid([value, ...rest])).toBe(false);
  }
});

test.each([0, 1, 2])("Spy draws available cards from pile size %i", (size) => {
  const m = scenario(),
    p = m.players[0];
  p.pile = p.pile.slice(0, size);
  const next = cast(m, "luma");
  expect(next.players[1].board[0]).toMatchObject({
    owner: 0,
    id: "luma",
    row: "Siege",
  });
  expect(next.players[0].hand.length).toBe(p.hand.length - 1 + size);
  expect(step(next).players[1].discard[0].id).toBe("luma");
});
test("Decoy captures Spy for replay and Scorch discards on the receiving side", () => {
  const m = scenario();
  m.players[1].passed = false;
  m.players[1].hand = deck(1);
  const spy = cast(m, "luma");
  for (const [index, target, zone] of [
    [30, 0, "hand"],
    [29, undefined, "discard"],
  ] as const) {
    const n = act(
      spy,
      { side: 1, turn: spy.turn, kind: "play", index, target },
      1,
    ).state;
    expect(n.players[1][zone].at(-1)?.instanceId).toBe("0-11");
    if (zone === "hand") {
      const passed = step(n);
      const replay = act(
        passed,
        {
          side: 1,
          turn: passed.turn,
          kind: "play",
          index: passed.players[1].hand.length - 1,
        },
        101,
      ).state;
      expect(replay.players[0].board.at(-1)).toMatchObject({
        id: "luma",
        instanceId: "0-11",
        owner: 1,
      });
      expect(replay.players[1].pile.length).toBe(n.players[1].pile.length - 2);
    }
    expect(n.players[1].board.some((c) => c.id === "luma")).toBe(false);
  }
});
test("Medic validates a full chain, revives another Medic and resolves Spy once", () => {
  const m = scenario(),
    p = m.players[0],
    cards = deck(0);
  p.hand = [
    {
      ...availableCards().find((c) => c.id === "neu_yennefer_of_vengerberg")!,
      instanceId: "yen",
    },
    cards[0],
  ];
  p.discard = [cards[17], cards[11], cards[21], cards[29]];
  const options = choices(p.hand[0], p);
  expect(options).toHaveLength(2);
  const play = {
    side: 0 as const,
    turn: m.turn,
    kind: "play" as const,
    index: 0,
  };
  for (const revival of [undefined, "bad", "[]"])
    expect(act(m, { ...play, revival }, 0).state).toBe(m);
  const next = act(
    m,
    { ...play, revival: options.find((c) => c.chain?.length === 2)!.revival },
    0,
  ).state;
  expect(next.players[0].board).toHaveLength(2);
  expect(next.players[1].board[0].id).toBe("luma");
  expect(next.players[0].discard).toEqual(
    cards.filter((c) => c.hero || c.id === "scorch"),
  );
  expect(next.players[0].hand).toHaveLength(3);
  p.discard = [];
  expect(step(m, 0).players[0].board).toHaveLength(1);
});
test("revived Muster pulls each matching copy exactly once and shuffles reproducibly", () => {
  const m = scenario(),
    p = m.players[0],
    cards = deck(0);
  cards.splice(6, 3, ...deck(1).slice(6, 9));
  p.hand = [cards[17], cards[6], cards[0]];
  p.discard = [cards[7]];
  p.pile = [cards[8], ...cards.slice(9, 15)];
  const play = {
    side: 0 as const,
    turn: m.turn,
    kind: "play" as const,
    index: 0,
    revival: choices(p.hand[0], p)[0].revival,
  };
  const next = act(m, play, 0).state;
  expect(next).toEqual(act(m, play, 0).state);
  const after = next.players[0];
  expect(after.board.map((c) => c.instanceId).sort()).toEqual([
    "0-17",
    "1-6",
    "1-7",
    "1-8",
  ]);
  expect(after.hand).toEqual([cards[0]]);
  expect(after.pile).toHaveLength(6);
  expect(after.pile).not.toEqual(cards.slice(9, 15));
  expect(act(m, play, 60000).state.players[0].hand).toEqual(p.hand);
});

test("leader faction, legal targets, turn cost, stacking and match-wide use", () => {
  const opening = deal(5, 0);
  expect(confirmOpening(opening, 0, [], opening.seed, 1, "cinder")).toBe(
    opening,
  );
  const m = scenario();
  m.players[1].passed = false;
  const a = {
    side: 0 as const,
    turn: m.turn,
    kind: "leader" as const,
    leader: "solenne" as const,
    row: "Siege" as const,
  };
  expect(act(m, a, 5).state).toBe(m);
  m.players[0].board = [placed("senna", "Siege")];
  expect(act(m, { ...a, leader: "cinder" }, 5).state).toBe(m);
  expect(act(m, { ...a, row: "Melee" }, 5).state).toBe(m);
  expect(act(m, { ...a, row: undefined }, 5).state).toBe(m);
  const n = act(m, a, 5).state;
  expect(n).toMatchObject({ active: 1, turn: m.turn + 1, deadline: 60005 });
  expect(total(n.players[0].board, n.players[0])).toBe(12);
  const again = step(n);
  expect(cast(again, "horn", { row: "Siege" })).toBe(again);
  const next = step(again);
  next.players[0].board = [placed("senna", "Siege")];
  expect(act(next, { ...a, turn: next.turn }, 10).state).toBe(next);
  m.players[0].passed = true;
  expect(act(m, a, 10).state).toBe(m);
});
test("Eredin requires deck weather and clears both sides, CPU chooses it", () => {
  const m = scenario();
  m.active = 1;
  const [a, b] = m.players;
  b.passed = false;
  const action = {
    side: 1 as const,
    turn: m.turn,
    kind: "leader" as const,
    leader: "cinder" as const,
    weatherId: "clear",
  };
  b.pile = [];
  expect(act(m, action, 0).state).toBe(m);
  b.pile = [deck(1)[27]];
  a.weather = ["Melee"];
  b.weather = ["Melee"];
  b.board = [placed("eira")];
  expect(
    choose(1, m.turn, { ...ownView(b), hand: [] }, publicField(a, 10)),
  ).toMatchObject(action);
  const n = act(m, action, 1).state;
  expect(n.players.map((p) => p.weather)).toEqual([[], []]);
  expect(n.players[1].used).toBe(true);
});
test("Aurora draws only for nonfinal outright wins with a card available", () => {
  for (const mode of ["win", "tie", "empty", "final"]) {
    const m = scenario(),
      [a, b] = m.players;
    a.board = [placed("mira")];
    if (mode === "tie") b.board = [placed("mira")];
    if (mode === "empty") a.pile = [];
    if (mode === "final") {
      a.wins = 1;
      b.board = [placed("luma")];
    }
    const next = step(m);
    expect(next.players[0].hand).toEqual(
      mode === "win" ? [...a.hand, a.pile[0]] : a.hand,
    );
    expect(next.players[1].board.length).toBe(mode === "tie" ? 1 : 0);
    if (mode === "final") expect(next.result).toBe(0);
  }
});
test.each(["yuna", "nyra", "mira"])(
  "Ember keeps %s without retriggering and clears effects",
  (id) => {
    const m = scenario(),
      [a, b] = m.players;
    b.board = [
      placed("iona"),
      placed("decoy"),
      { ...placed("luma"), owner: 0 },
      placed(id),
    ];
    b.horns = ["Melee"];
    b.weather = ["Melee"];
    b.discard = [deck(1)[0]];
    const n = step(m),
      ember = n.players[1];
    expect(ember.board).toEqual([placed(id)]);
    expect(ember.horns).toEqual([]);
    expect(ember.weather).toEqual([]);
    expect(total(ember.board, ember)).toBe(placed(id).power);
    expect(ember.hand).toEqual(b.hand);
    expect(ember.pile).toEqual(b.pile);

    expect(ember.discard.map((c) => c.id)).toEqual([
      "rhea",
      "iona",
      "decoy",
      "luma",
    ]);
  },
);
test("retention is seeded and Scorch eliminates candidates", () => {
  const m = scenario();
  m.players[1].board = [placed("mira"), placed("eira")];
  expect(step(m)).toEqual(step(m));
  expect(step(m).players[1].board).toHaveLength(1);
  const burned = cast(m, "scorch");
  expect(step(burned).players[1].board).toEqual([placed("mira")]);
  m.players[1].board = [placed("decoy"), placed("iona")];
  expect(step(m).players[1].board).toEqual([]);
});

test("Siege Expert adds after Bond and before Horn", () => {
  const board = ["nami", "nami", "kiri"].map((id) => placed(id, "Siege"));
  expect(total(board)).toBe(35);
  expect(total(board, { board, horns: ["Siege"], weather: [] })).toBe(70);
});
test("Scorch removes tied ones across sides while ignoring Heroes", () => {
  const m = scenario();
  for (const p of m.players) {
    p.board = [placed("mira"), placed("iona")];
    p.weather = ["Melee"];
  }
  const next = cast(m, "scorch");
  for (const p of next.players) {
    expect(p.board.map((c) => c.id)).toEqual(["iona"]);
    expect(p.discard.at(-1)?.id).toBe("mira");
  }
});
test("Eredin consumes only the chosen deck card and rejects missing or illegal targets", () => {
  const m = scenario();
  m.active = 1;
  const p = m.players[1];
  p.passed = false;
  p.pile = deck(1).slice(24, 29);
  const action = {
    kind: "leader" as const,
    leader: "cinder" as const,
    turn: m.turn,
    side: 1 as const,
  };
  for (const weatherId of [undefined, "horn", "unknown"])
    expect(act(m, { ...action, weatherId }, 0).state).toBe(m);
  const n = act(m, { ...action, weatherId: "fog" }, 1).state;
  expect(n.players[1].discard.at(-1)).toEqual(p.pile[1]);
  expect(n.players[1].pile).toEqual(p.pile.filter((c) => c.id !== "fog"));
  expect(n.players.map((x) => x.weather)).toEqual([["Ranged"], ["Ranged"]]);
  expect(n.players[1].used).toBe(true);
});
test("receiving Medic can replay a Scorched Spy and draw twice", () => {
  const m = scenario();
  m.players[0].board = [{ ...placed("luma", "Siege"), owner: 1 }];
  const n = cast(m, "scorch"),
    p = n.players[0];
  const revival = choices(
    p.hand.find((c) => c.id === "yuna")!,
    p,
  )[0].revival;
  const after = act(
    n,
    {
      side: 0,
      turn: n.turn,
      kind: "play",
      index: p.hand.findIndex((c) => c.id === "yuna"),
      revival,
    },
    102,
  ).state;
  expect(after.players[1].board.at(-1)).toMatchObject({ id: "luma", owner: 0 });
  expect(after.players[0].pile.length).toBe(p.pile.length - 2);
});

test("one Medic action resolves both revivals before control changes", () => {
  const m = scenario(),
    p = m.players[0],
    cards = deck(0);
  m.players[1].passed = false;
  m.players[1].hand = [deck(1)[0]];
  p.hand = [
    {
      ...availableCards().find((c) => c.id === "neu_yennefer_of_vengerberg")!,
      instanceId: "yen",
    },
    cards[0],
  ];
  p.discard = [cards[17], cards[13], cards[21], cards[30]];
  const choice = choices(p.hand[0], p).find((c) => c.chain?.length === 2)!;
  const n = act(
    m,
    { side: 0, turn: m.turn, kind: "play", index: 0, revival: choice.revival },
    10,
  ).state;
  expect(n.active).toBe(1);
  expect(n.turn).toBe(m.turn + 1);
  expect(n.players[0].board.map((c) => c.instanceId)).toEqual([
    "yen",
    "0-17",
    "0-13",
  ]);
  expect(n.players[0].discard).toEqual([cards[21], cards[30]]);
});
test("Muster takes only hand and pile matches and leaves a discarded copy alone", () => {
  const m = scenario(),
    p = m.players[0],
    cards = deck(1);
  p.hand = [cards[6], cards[0]];
  p.pile = [cards[7], cards[1]];
  p.discard = [cards[8]];
  const n = cast(m, "kora").players[0];
  expect(n.board.map((c) => c.instanceId)).toEqual(["1-6", "1-7"]);
  expect(n.discard).toEqual([cards[8]]);
  expect(n.pile).toEqual([cards[1]]);
});
test.each(["tie", "loss"] as const)(
  "provisional Monsters retention after a %s",
  (outcome) => {
    const m = scenario();
    m.players[0].board = [placed(outcome === "tie" ? "mira" : "eira")];
    m.players[1].board = [placed("mira"), placed("decoy")];
    const n = step(m);
    expect(n.result).toBeNull();
    expect(n.players[1].board).toEqual([placed("mira")]);
  },
);
test("provisional combined Siege effects recalculate after Clear Weather", () => {
  const m = scenario();
  m.players[0].board = ["nami", "nami", "kiri"].map((id) =>
    placed(id, "Siege"),
  );
  const wet = cast(cast(m, "rain"), "horn", { row: "Siege" });
  const row = wet.players[0];
  expect(total(row.board, row)).toBe(14);
  const clear = cast(wet, "clear").players[0];
  expect(total(clear.board, clear)).toBe(70);
});
