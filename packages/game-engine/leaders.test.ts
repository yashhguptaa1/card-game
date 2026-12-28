import { test, expect } from "vitest";
import { starterDeck, rows, type Row, factions, type Card } from "../cards";
import {
  act,
  confirmOpening,
  openingChooser,
  leaderOptions,
  leaders,
  start,
  total,
  choices,
  other,
  type Match,
  type Leader,
  type Action,
} from "./index";
import { chooseLeader, choose, ownView, publicField, levels } from "../bot";
const basic = starterDeck("Northern Realms");
const card = (id: string) => basic.find((c) => c.id === id)!;
const byKind = (kind: string) => leaders.find((l) => l.effect.kind === kind)!;
function game(l: Leader, r: Leader = leaders[0]) {
  let m = start(
    52,
    0,
    [starterDeck(l.faction), starterDeck(r.faction)],
    [l.id, r.id],
  );
  for (const i of [0, 1] as const)
    m = confirmOpening(
      m,
      i,
      [],
      m.seed,
      0,
      m.players[i].leader,
      openingChooser(m) === i ? 0 : undefined,
    );
  m.active = 0;
  return m;
}
const ids = (m: Match) =>
  m.players
    .flatMap((p) =>
      [...p.board, ...p.hand, ...p.pile, ...p.discard].map((c) => c.instanceId),
    )
    .sort();
test("all factions expose the workbook leader counts and reject cross-faction IDs", () => {
  expect(
    factions.map((f) => leaders.filter((l) => l.faction === f).length),
  ).toEqual([5, 5, 5, 5, 2]);
  expect(new Set(leaders.map((l) => l.referenceId)).size).toBe(22);
  expect(() => start(1, 0, [basic, basic], ["cinder", "solenne"])).toThrow();
});
for (const l of leaders) {
  test(l.name + " resolves only legal activations", () => {
    const m = game(l),
      [p, q] = m.players,
      e = l.effect;
    if (l.passive) {
      expect(leaderOptions(0, p, q)).toEqual([]);
      expect(
        act(m, { kind: "leader", leader: l.id, side: 0, turn: 0 }, 2).state,
      ).toBe(m);
      if (e.kind === "extra") expect(p.hand).toHaveLength(11);
      if (e.kind === "cancel") expect(q.cancelled).toBe(true);
      if (e.kind === "spies")
        for (const x of [p, q])
          expect(total([{ ...card("luma"), row: "Siege" }], x)).toBe(2);
      if (e.kind === "resist") {
        p.weather = ["Melee"];
        expect(total([{ ...card("wren"), row: "Melee" }], p)).toBe(3);
      }
      if (e.kind === "random")
        for (const x of [p, q]) {
          x.discard = [card("mira"), card("eira")];
          expect(choices(card("yuna"), x)).toEqual([
            { row: "Siege", label: "Revive a random unit" },
          ]);
        }
      return;
    }
    p.hand = [];
    q.hand = [];
    p.pile = [];
    p.discard = [];
    q.discard = [];
    expect(leaderOptions(0, p, q)).toEqual([]);
    p.hand = [card("mira"), card("wren"), card("iris")];
    q.hand = basic.slice(0, 6);
    p.pile = basic.slice(24);
    p.discard = [card("iona"), card("mira")];
    q.discard = [card("eira"), card("decoy")];
    if (e.kind === "horn") {
      p.board = [{ ...card("wren"), row: e.row }];
      p.horns = [e.row];
      expect(leaderOptions(0, p, q)).toEqual([]);
      p.horns = [];
    }
    if (e.kind === "burn") {
      q.board = [{ ...card("wren"), row: e.row }];
      expect(leaderOptions(0, p, q)).toEqual([]);
      q.board.push(
        { ...card("wren"), row: e.row },
        { ...card("iona"), row: e.row },
      );
    }
    if (e.kind === "clear") p.weather = q.weather = ["Siege"];
    if (e.kind === "agile") {
      p.board = [
        {
          ...starterDeck("Monsters").find((c) => c.id === "asha")!,
          row: "Melee",
        },
      ];
      p.weather = ["Melee"];
    }
    const opt = leaderOptions(0, p, q)[0];
    expect(opt).toBeDefined();
    const action: Action = {
      kind: "leader",
      side: 0,
      leader: l.id,
      turn: 0,
      row: opt.row,
      weatherId: opt.weatherId,
      pick: opt.pick,
      take: opt.take,
      drop: opt.take ? [2, 0] : undefined,
    };
    expect(act(m, { ...action, pick: -1 }, 2).state).toBe(m);
    if (opt.take) expect(act(m, { ...action, drop: [0, 0] }, 2).state).toBe(m);
    const n = act(m, action, 2).state,
      [a, b] = n.players;
    expect(n).toEqual(act(m, action, 2).state);
    expect(ids(n)).toEqual(ids(m));
    expect(a.used).toBe(true);
    expect(n.turn).toBe(1);
    expect(leaderOptions(0, a, b)).toEqual([]);
    expect(act({ ...n, active: 0 }, { ...action, turn: 1 }, 3).state.turn).toBe(
      1,
    );
    switch (e.kind) {
      case "horn":
        expect(a.horns).toEqual([e.row]);
        break;
      case "burn":
        expect(b.board.map((c) => c.id)).toEqual(["iona"]);
        expect(b.discard).toHaveLength(4);
        break;
      case "agile":
        expect(a.board[0].row).toBe("Ranged");
        break;
      case "weather":
        expect(a.weather).toEqual([e.row ?? "Melee"]);
        expect(b.weather).toEqual(a.weather);
        break;
      case "clear":
        expect(a.weather.concat(b.weather)).toEqual([]);
        break;
      case "shuffle":
        expect(a.discard.concat(b.discard)).toEqual([]);
        expect(a.pile.length).toBe(p.pile.length + 2);
        break;
      case "peek":
        expect(a.inspected).toHaveLength(3);
        expect(publicField(a, a.hand.length)).not.toHaveProperty("inspected");
        expect(b.hand).toEqual(q.hand);
        break;
      case "restore":
        expect(a.hand.at(-1)?.id).toBe("mira");
        break;
      case "steal":
        expect(a.hand.at(-1)?.id).toBe("eira");
        break;
      case "tutor":
        expect(a.hand.map((c) => c.id)).toEqual(["wren", opt.take]);
        expect(n.notices.join()).not.toContain(opt.label);
        break;
    }
  });
}
test("White Flame prevents opening draw and passives but leaves faction choice intact", () => {
  const m = game(byKind("extra"), byKind("cancel"));
  expect(m.players[0].hand.length).toBe(10);
  expect(openingChooser(m)).toBe(0);
  const n = game(byKind("cancel"), byKind("spies"));
  expect(n.players.every((p) => !p.doubleSpies)).toBe(true);
});
test("random Medic cannot choose a specific target and resolves once", () => {
  const m = game(byKind("random")),
    [p] = m.players;
  p.hand = [card("yuna"), card("mira")];
  p.discard = [card("wren"), card("eira"), card("iona")];
  const a = { kind: "play" as const, index: 0, turn: 0, side: 0 as const };
  expect(act(m, { ...a, revival: "[]" }, 1).state).toBe(m);
  const n = act(m, a, 1).state;
  expect(n.players[0].board).toHaveLength(2);
  expect(n.players[0].discard).toContainEqual(card("iona"));
  expect(n).toEqual(act(m, a, 1).state);
});
test.each(levels)(
  "%s can use each selected leader in seeded mirrors",
  (level) => {
    for (const l of leaders) {
      const r = leaders.find((o) => o.faction === l.faction && o !== l)!;
      let m = game(l, r);
      const initial = ids(m);
      while (m.phase !== "finished" && m.turn < 90) {
        const side = m.active,
          p = m.players[side],
          q = m.players[other(side)];
        const move = choose(
          side,
          m.turn,
          ownView(p),
          publicField(q, q.hand.length),
          level,
        );
        const next = act(m, move, 1).state;
        expect(next.turn).toBe(m.turn + 1);
        expect(ids(next)).toEqual(initial);
        m = next;
      }
      expect(m.result).not.toBeNull();
    }
  },
  30000,
);

test.each(levels)(
  "%s uses the Ranged Scorch counter without hidden input",
  (level) => {
    const l = leaders.find(
      (x) => x.effect.kind === "burn" && x.effect.row === "Ranged",
    )!;
    const m = game(l),
      [p, q] = m.players;
    p.hand = [];
    q.board = [
      { ...card("sora"), row: "Ranged" },
      { ...card("sora"), row: "Ranged" },
    ];
    const decide = () =>
      choose(0, 0, ownView(p), publicField(q, q.hand.length), level);
    const move = decide();
    expect(move).toMatchObject({ kind: "leader", leader: l.id });
    q.hand.reverse();
    q.pile.reverse();
    p.pile.reverse();
    expect(decide()).toEqual(move);
    expect(act(m, move, 1).state.players[1].board).toHaveLength(0);
  },
);
test("automatic CPU selection is stable across order changes and legal for every faction", () => {
  for (const f of factions) {
    const deck = starterDeck(f);
    const id = chooseLeader(deck);
    expect(chooseLeader(deck.reverse())).toBe(id);
    expect(leaders.find((l) => l.id === id)?.faction).toBe(f);
  }
});
test("a cancelled active leader cannot be played even with a target", () => {
  const m = game(leaders[0], byKind("cancel"));
  m.players[0].board = [{ ...card("nyra"), row: "Siege" }];
  expect(
    act(
      m,
      { side: 0, turn: 0, kind: "leader", leader: "solenne", row: "Siege" },
      0,
    ).state,
  ).toBe(m);
});
for (const kind of ["restore", "steal"])
  for (const invader of [false, true]) {
    test(
      kind + " chooses the exact discard instance, Invader=" + invader,
      () => {
        const m = game(byKind(kind), invader ? byKind("random") : leaders[0]);
        const [p, q] = m.players,
          source = kind === "restore" ? 0 : 1;
        const pile = m.players[source].discard;
        const action = {
          kind: "leader" as const,
          side: 0 as const,
          turn: 0,
          leader: p.leader,
        };
        expect(leaderOptions(0, p, q)).toEqual([]);
        pile.push(
          ...["iona", "decoy", "scorch", "frost"].map((id) => card(id)),
        );
        expect(leaderOptions(0, p, q)).toEqual([]);
        pile.push(
          { ...card("wren"), instanceId: "first" },
          { ...card("wren"), instanceId: "second" },
        );
        expect(leaderOptions(0, p, q).map((o) => o.pick)).toEqual([4, 5]);
        for (const pick of [undefined, 0, 1, 2, 3, 6])
          expect(act(m, { ...action, pick }, 1).state).toBe(m);
        const n = act(m, { ...action, pick: 5 }, 1).state;
        expect(n.players[0].hand.at(-1)?.instanceId).toBe("second");
        expect(n.players[source].discard.at(-1)?.instanceId).toBe("first");
        expect(n.players[1].hand).toEqual(q.hand);
        expect(ids(n)).toEqual(ids(m));
        p.pile.push(...p.hand.splice(0));
        for (const level of levels) {
          const move = choose(
            0,
            0,
            ownView(p),
            publicField(q, q.hand.length),
            level,
          );
          expect(move).toMatchObject({
            kind: "leader",
            pick: expect.any(Number),
          });
          const after = act(m, move, 1).state;
          expect(after.players[0].hand[0].id).toBe("wren");
          expect(ids(after)).toEqual(ids(m));
        }
      },
    );
  }
