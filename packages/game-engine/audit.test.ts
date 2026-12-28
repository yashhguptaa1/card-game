import { expect, test } from "vitest";
import raw from "../../reference/catalogue.json";
import {
  availableCards,
  starterDeck,
  factions,
  valid,
  type Faction,
} from "../cards";
import {
  start,
  act,
  other,
  confirmOpening,
  openingChooser,
  leaders,
  choices,
  leaderOptions,
  type Match,
} from "./index";
import {
  choose,
  ownView,
  publicField,
  levels,
  mulligan,
  chooseStarter,
} from "../bot";
const all = availableCards();
function expanded(f: Faction) {
  const starter = starterDeck(f);
  return starter.concat(
    all.filter(
      (c) =>
        (c.faction === f || c.faction === "Neutral") &&
        !starter.some((s) => s.id === c.id),
    ),
  );
}
const decks = factions.map(expanded);
test("every collectible has a playable route and runtime tokens are absent", () => {
  const limits: string[] = [];
  for (const r of raw) {
    const c = all.find((x) => x.referenceId === r.Card_ID);
    if (r.Category === "Token") {
      expect(c).toBeUndefined();
      expect(r.collectibleCopies).toBe(0);
      continue;
    }
    if (r.Category === "Leader") {
      const l = leaders.find((x) => x.referenceId === r.Card_ID)!;
      const e = l.effect;
      const label =
        e.kind === "burn"
          ? "Scorch " + (e.row === "Melee" ? "Close" : e.row)
          : e.kind === "horn"
            ? (e.row === "Melee" ? "Close" : e.row) + " Horn"
            : e.kind === "weather"
              ? "Play " +
                (e.row
                  ? { Melee: "Frost", Ranged: "Fog", Siege: "Rain" }[e.row]
                  : "Weather")
              : (
                  {
                    clear: "Clear Weather",
                    peek: "Peek Hand",
                    random: "Random Medics",
                    steal: "Steal Graveyard",
                    cancel: "Cancel Leader",
                    extra: "Extra Card",
                    agile: "Optimize Agile",
                    spies: "Double Spies",
                    restore: "Graveyard to Hand",
                    tutor: "Tutor Card",
                    shuffle: "Shuffle Graveyards",
                    resist: "Halve Weather",
                  } as const
                )[e.kind];
      expect("Leader: " + label).toBe(r.Primary_Ability);
      continue;
    }
    expect(c).toMatchObject({
      name: r.Card_Name,
      faction: r.Faction,
      id: r.playableId,
      power: Number(r.Points),
      hero: r.Is_Hero === "Yes",
    });
    if (c!.limit !== r.collectibleCopies)
      limits.push(c!.id + "=" + c!.limit + "/" + r.collectibleCopies);
    const deck = decks.find((d) => d.some((t) => t.id === c!.id))!;
    expect(valid(deck)).toBe(true);
    let m = start(9, 0, [deck, deck]);
    for (const i of [0, 1] as const) m = confirmOpening(m, i, [], m.seed, 0);
    const side = m.active,
      p = m.players[side],
      pool = p.hand.concat(p.pile);
    const index = pool.findIndex((t) => t.id === c!.id);
    p.hand = pool.splice(index, 1);
    p.pile = pool;
    if (c!.special === "Decoy") {
      const j = p.pile.findIndex((t) => !t.hero && t.type === "unit");
      const [unit] = p.pile.splice(j, 1);
      p.board.push({ ...unit, row: unit.eligibleRows[0] });
    }
    const option = choices(p.hand[0], p)[0];
    expect(option, c!.id).toBeDefined();
    expect(
      act(
        m,
        {
          kind: "play",
          index: 0,
          side,
          turn: 0,
          row: option.row,
          target: option.target,
          revival: option.revival,
        },
        1,
      ).state.turn,
      c!.id,
    ).toBe(1);
  }
  expect(limits.sort()).toEqual(
    "eira=2/1 mira=3/1 sora=3/1 nyra=3/2 yuna=2/1 kiri=2/3 luma=2/1 st_havekar_healer=1/3 tala=2/1 vera=2/1 rhea=3/1 lyra=2/1 fia=2/1 juno=2/1 zuri=2/1 asha=3/1 sk_war_longship=2/3 horn=1/3 decoy=1/3 scorch=1/3 frost=1/3 fog=1/3 rain=1/3 clear=1/3"
      .split(" ")
      .sort(),
  );
});
const inventory = (m: Match) =>
  m.players
    .flatMap((p) =>
      [...p.board, ...p.hand, ...p.pile, ...p.discard]
        .filter((c) => c.limit || "source" in c)
        .map((c) => c.instanceId),
    )
    .sort();
test("paired expanded deck simulations check every action", () => {
  const times = levels.map(() => [] as number[]),
    scores = levels.map(() => [0, 0, 0]);
  let games = 0,
    actions = 0;
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++)
      for (let level = 0; level < 3; level++)
        for (const seat of [0, 1] as const) {
          const seed = 98000 + i * 5 + j;
          const pair = [level, (level + 1) % 3];
          if (seat) pair.reverse();
          let m = start(seed, 0, [decks[i], decks[j]]);
          const ids = inventory(m);
          expect(new Set(ids).size).toBe(ids.length);
          for (const s of [0, 1] as const) {
            const p = m.players[s];
            m = confirmOpening(
              m,
              s,
              mulligan(p.hand, p.pile.length, levels[pair[s]]),
              m.seed,
              0,
              p.leader,
              openingChooser(m) === s ? chooseStarter(s, p.hand) : undefined,
            );
            expect(inventory(m)).toEqual(ids);
          }
          while (m.phase === "playing" && m.turn < 140) {
            const s = m.active,
              p = m.players[s],
              q = m.players[other(s)],
              d = pair[s],
              own = ownView(p),
              enemy = publicField(q, q.hand.length);
            const t = performance.now(),
              move = choose(s, m.turn, own, enemy, levels[d]);
            times[d].push(performance.now() - t);
            if (!m.turn) {
              const clone = structuredClone(q);
              clone.hand = clone.pile.slice(0, q.hand.length);
              if (clone.hand.length < q.hand.length)
                clone.hand = q.hand.slice().reverse();
              clone.pile.reverse();
              expect(
                choose(
                  s,
                  m.turn,
                  ownView({ ...p, pile: p.pile.slice().reverse() }),
                  publicField(clone, clone.hand.length),
                  levels[d],
                ),
              ).toEqual(move);
            }
            const next = act(m, move, 1).state;
            expect(next.turn, JSON.stringify(move)).toBe(m.turn + 1);
            expect(inventory(next)).toEqual(ids);
            m = next;
            actions++;
          }
          expect(m.phase).toBe("finished");
          games++;
          scores[level][m.result === "draw" ? 2 : m.result === seat ? 0 : 1]++;
        }
  expect(games).toBe(150);
  console.log(
    "BENCH",
    JSON.stringify({
      games,
      actions,
      scores,
      times: times.map((arr) => {
        arr.sort((a, b) => a - b);
        return [
          arr.length,
          arr.reduce((a, b) => a + b) / arr.length,
          arr[Math.ceil(arr.length * 0.95) - 1],
          arr.at(-1),
        ];
      }),
    }),
  );
}, 60000);
test("multiple Storm copies offer one weather action and spend exactly one", () => {
  const deck = expanded("Monsters");
  const storm = all.find((c) => c.id === "neu_skellige_storm")!;
  const cards = deck.concat(storm, storm);
  let m = start(9, 0, [cards, cards]);
  for (const s of [0, 1] as const) m = confirmOpening(m, s, [], m.seed, 0);
  const side = m.active,
    p = m.players[side];
  p.pile.push(...p.hand.splice(0));
  const before = inventory(m);
  const options = leaderOptions(side, p, m.players[other(side)]).filter(
    (o) => o.weatherId === storm.id,
  );
  expect(options).toHaveLength(1);
  const n = act(
    m,
    { side, turn: 0, kind: "leader", leader: p.leader, weatherId: storm.id },
    1,
  ).state;
  expect(n.players[side].pile.filter((c) => c.id === storm.id)).toHaveLength(2);
  expect(inventory(n)).toEqual(before);
});
test("automatic passes are included in visible action history", () => {
  let m = start(12, 0);
  for (const s of [0, 1] as const) m = confirmOpening(m, s, [], m.seed, 0);
  const p = m.players[other(m.active)];
  p.pile.push(...p.hand.splice(0));
  p.used = true;
  const n = act(m, { side: m.active, turn: 0, kind: "pass" }, 1).state;
  expect(n.notices[0]).toContain("passed (empty hand)");
  expect(n.notices[0]).toContain("round ended");
});
test.each(levels)(
  "CPU %s resolves Storm and Ermion through real turn actions",
  (level) => {
    for (const id of ["neu_skellige_storm", "sk_ermion"]) {
      const deck = expanded("Skellige");
      let m = start(48, 0, [deck, deck]);
      for (const side of [0, 1] as const)
        m = confirmOpening(m, side, [], m.seed, 0);
      const side = m.active,
        p = m.players[side],
        q = m.players[other(side)];
      for (const x of [p, q]) {
        x.pile.push(...x.hand.splice(0));
        x.used = true;
      }
      p.hand = p.pile.splice(
        p.pile.findIndex((c) => c.id === id),
        1,
      );
      const target = id === "sk_ermion" ? p : q;
      for (const row of (id === "sk_ermion"
        ? ["Ranged"]
        : ["Ranged", "Siege"]) as ("Ranged" | "Siege")[]) {
        const [c] = target.pile.splice(
          target.pile.findIndex((c) =>
            id === "sk_ermion"
              ? c.id === "sk_young_berserker"
              : !c.hero && c.power >= 4 && c.eligibleRows.includes(row),
          ),
          1,
        );
        target.board.push({ ...c, row });
      }
      for (const x of [p, q])
        x.hand.push(
          ...x.pile.splice(
            x.pile.findIndex(
              (c) => c.type === "unit" && c.power <= 2 && !c.abilities.length,
            ),
            1,
          ),
        );
      const move = choose(
        side,
        0,
        ownView(p),
        publicField(q, q.hand.length),
        level,
      );
      expect(move).toMatchObject({ kind: "play", index: 0 });
      const n = act(m, move, 1).state;
      expect(inventory(n)).toEqual(inventory(m));
      if (id === "sk_ermion") expect(n.players[side].board[0].power).toBe(8);
      else expect(n.players.every((x) => x.weather.length === 2)).toBe(true);
    }
  },
);
