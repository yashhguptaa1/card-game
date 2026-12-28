import { test, expect } from "vitest";
import {
  availableCards,
  starterDeck,
  valid,
  factions,
  type Card,
  type Faction,
} from "../cards";
import {
  deploy,
  total,
  resolve,
  choices,
  act,
  start,
  confirmOpening,
  openingChooser,
  other,
  type Field,
} from "./index";
import { choose, ownView, publicField, levels } from "../bot";
const all = availableCards();
const get = (id: string) => structuredClone(all.find((c) => c.id === id)!);
function field(): Field & { discard: Card[]; hand: Card[]; pile: Card[] } {
  return { board: [], weather: [], horns: [], discard: [], hand: [], pile: [] };
}
function play(id: string, p = field(), q = field()) {
  const card = get(id);
  deploy(card, choices(card, p)[0], 0, p, q, p, 5, []);
  return p;
}
test("Cerys recruits bonded Maidens from both zones and Darkness cannot pull Gaunter", () => {
  const p = field();
  p.hand = [get("sk_clan_drummond_shield_maiden")];
  p.pile = structuredClone(p.hand);
  play("sk_cerys", p);
  expect(total(p.board, p)).toBe(26);
  p.hand = [get("neu_gaunter_odimm")];
  play("neu_gaunter_odimm_darkness", p);
  expect(p.hand).toHaveLength(1);
  const q = field();
  q.pile = [get("kora")];
  play("mo_arachas_behemoth", q);
  expect(q.board.map((c) => c.row)).toEqual(["Siege", "Melee"]);
});
test("Hero Medic triggers a row burn, Hero Spy draws, unit Horn does not stack", () => {
  const p = field(),
    q = field();
  play("wren", q);
  play("wren", q);
  p.discard = [get("neu_villentretenmerth")];
  play("neu_yennefer_of_vengerberg", p, q);
  expect(q.discard).toHaveLength(2);
  expect(p.discard).toHaveLength(0);
  p.pile = [get("wren")];
  play("neu_mysterious_elf", p, q);
  expect(q.board[0].owner).toBe(0);
  expect(p.hand).toHaveLength(1);
  const h = play("neu_dandelion");
  play("wren", h);
  expect(total(h.board, h)).toBe(12);
  h.horns = ["Melee"];
  expect(total(h.board, h)).toBe(14);
});
test("Pirate resolves symmetric ties and destroyed Avengers create only board tokens", () => {
  const q = play("sora"),
    p = play("sk_clan_dimun_pirate", field(), q);
  expect(q.discard[0].id).toBe("sora");
  expect(p.discard[0].id).toBe("sk_clan_dimun_pirate");
  play("neu_cow", p);
  play("sk_kambi", q);
  const result = resolve(get("scorch"), { label: "Scorch" }, p, q);
  expect(result.removed[0].id).toBe("sk_kambi");
  expect(q.board[0].hero).toBe(true);
  expect(p.board[0].power).toBe(8);
  expect(choices(get("decoy"), p)).toEqual([]);
  expect(resolve(get("scorch"), { label: "Scorch" }, p, q).spent).toHaveLength(
    1,
  );
  expect(p.board).toHaveLength(0);
});
function expanded(f: Faction) {
  const cards = [
    ...starterDeck(f),
    ...all.filter(
      (c) =>
        c.id === c.referenceId &&
        c.type === "unit" &&
        (c.faction === f || c.faction === "Neutral") &&
        !starterDeck(f).some((d) => d.id === c.id),
    ),
  ];
  expect(valid(cards)).toBe(true);
  return cards;
}
test("expanded seeded decks finish across all 25 pairings without losing collectible instances", () => {
  const decks = factions.map(expanded);
  let seed = 40;
  for (const left of decks)
    for (const right of decks) {
      let m = start(++seed, 0, [left, right]);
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
      const ids = () =>
        m.players
          .flatMap((p) =>
            [...p.hand, ...p.pile, ...p.board, ...p.discard]
              .filter((c) => c.limit > 0)
              .map((c) => c.instanceId),
          )
          .sort();
      const initial = ids();
      expect(new Set(initial).size).toBe(left.length + right.length);
      while (m.phase !== "finished" && m.turn < 110) {
        const side = m.active,
          p = m.players[side],
          q = m.players[other(side)];
        const a = choose(
          side,
          m.turn,
          ownView(p),
          publicField(q, q.hand.length),
          levels[seed % 3],
        );
        const next = act(m, a, 1).state;
        expect(next.turn, JSON.stringify([seed, m.phase, a])).toBe(m.turn + 1);
        m = next;
        expect(ids()).toEqual(initial);
      }
      expect(m.phase).toBe("finished");
    }
}, 30000);

test("round cleanup creates one Avenger without duplicating its source", () => {
  let m = start(12, 0);
  for (const side of [0, 1] as const)
    m = confirmOpening(m, side, [], m.seed, 0);
  m.players[0].board = [
    { ...get("neu_cow"), row: "Ranged", instanceId: "cow" },
  ];
  for (let i = 0; i < 2; i++)
    m = act(m, { side: m.active, turn: m.turn, kind: "pass" }, 1).state;
  expect(m.players[0].board.map((c) => c.id)).toEqual([
    "neu_bovine_defense_force",
  ]);
  expect(
    m.players[0].discard.filter((c) => c.instanceId === "cow"),
  ).toHaveLength(1);
});
test("new unit limits and faction boundaries are enforced", () => {
  const d = starterDeck("Skellige"),
    c = get("sk_cerys");
  expect(valid([...d, c])).toBe(true);
  expect(valid([...d, c, c])).toBe(false);
  expect(valid([...d, get("mo_kayran")])).toBe(false);
  expect(valid([...d, { ...c, abilities: [] }])).toBe(false);
});
