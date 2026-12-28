import { expect, test } from "vitest";
import {
  availableCards,
  starterDeck,
  valid,
  type Card,
  type Row,
} from "../cards";
import { catalogue, unsupported } from "../cards/catalogue";
import {
  resolve,
  deploy,
  choices,
  total,
  start,
  confirmOpening,
  act,
  other,
  applyLeader,
  leaders,
  type Field,
} from "./index";
import { choose, levels, ownView, publicField } from "../bot";
import { saveDecks, loadDecks } from "../../apps/web/storage";
const all = availableCards(),
  young = "sk_young_berserker",
  adult = "sk_berserker",
  brew = "sk_mardroeme",
  storm = "neu_skellige_storm";
const card = (id: string, instanceId = id): Card => ({
  ...all.find((c) => c.id === id)!,
  instanceId,
});
function field(): Field & { hand: Card[]; pile: Card[]; discard: Card[] } {
  return { board: [], horns: [], weather: [], hand: [], pile: [], discard: [] };
}
function play(f: ReturnType<typeof field>, id: string, key = id) {
  const c = card(id, key);
  deploy(c, choices(c, f)[0], 0, f, field(), f, 10, []);
}
function special(f: Field, id: string, row?: Row, q: Field = field()) {
  const c = card(id);
  return resolve(
    c,
    choices(c, f).find((o) => o.row === row)!,
    f,
    q,
  );
}
test("all collectible cards linked, four runtime tokens barred from saved decks", () => {
  expect(unsupported.size).toBe(0);
  const tokens = catalogue.filter((c) => !c.collectible);
  expect(tokens).toHaveLength(4);
  const cards = [
    ...starterDeck("Skellige"),
    ...[adult, young, "sk_ermion", brew, storm].map((id) => card(id)),
  ];
  let data = "";
  const store = {
    getItem: () => data,
    setItem: (_key: string, s: string) => {
      data = s;
    },
  };
  saveDecks([{ name: "Clans", cards }], store);
  expect(loadDecks(store).decks[0].cards.map((c) => c.id)).toEqual(
    cards.map((c) => c.id),
  );
  for (const t of tokens) {
    expect(all.some((c) => c.id === t.referenceId)).toBe(false);
    expect(valid([...cards, { ...card(young), id: t.referenceId }])).toBe(
      false,
    );
    data = JSON.stringify({
      version: 1,
      decks: [
        { name: "invalid", ids: [...cards.map((c) => c.id), t.referenceId] },
      ],
    });
    expect(loadDecks(store).decks).toHaveLength(0);
  }
});
test("Ermion transforms Ranged before and after deployment and leaves other rows alone", () => {
  const f = field();
  play(f, adult);
  play(f, young, "a");
  play(f, "sk_ermion");
  play(f, young, "b");
  play(f, young, "c");
  expect(f.board.map((c) => c.power)).toEqual([4, 8, 8, 8, 8]);
  expect(total(f.board, f)).toBe(84);
  special(f, brew, "Ranged");
  expect(total(f.board, f)).toBe(84);
  for (const id of [brew, "horn"])
    expect(choices(card(id), f).some((o) => o.row === "Ranged")).toBe(false);
  special(f, brew, "Melee");
  play(f, "wren");
  expect(total(f.board, f)).toBe(100);
  expect(f.board[0]).toMatchObject({
    power: 14,
    row: "Melee",
    abilities: ["Morale Boost"],
    instanceId: adult,
  });
});
test("Scorch and Decoy recover the original collectible and Medic rechecks the row", () => {
  const f = field();
  special(f, brew, "Ranged");
  play(f, young, "first");
  play(f, young, "second");
  const d = card("decoy");
  const returned = resolve(d, choices(d, f)[0], f, field()).returned;
  expect(returned).toEqual(card(young, "first"));
  const result = special(f, "scorch");
  expect(result.spent[1]).toEqual(card(young, "second"));
  f.discard = [result.spent[1]];
  play(f, "yuna");
  expect(f.discard).toEqual([]);
  expect(f.board.at(-1)).toMatchObject({
    instanceId: "second",
    power: 8,
    id: "sk_transformed_young_vildkaarl",
  });
});
test("Storm overlaps Fog on both sides and clears via special and leader", () => {
  const p = field(),
    q = field();
  play(p, "sk_ermion");
  play(p, young);
  play(q, "nyra");
  play(q, "wren");
  special(p, "fog", undefined, q);
  special(p, storm, undefined, q);
  special(p, storm, undefined, q);
  for (const f of [p, q]) expect(f.weather).toEqual(["Ranged", "Siege"]);
  expect(total(p.board, p)).toBe(9);
  expect(total(q.board, q)).toBe(6);
  special(p, "clear", undefined, q);
  expect(total(p.board, p)).toBe(16);
  special(p, storm, undefined, q);
  p.leader = leaders.find((l) => l.effect.kind === "clear")!.id;
  applyLeader({ label: "Clear" }, p, q, []);
  for (const f of [p, q]) {
    expect(f.weather).toEqual([]);
    expect(f.storm).toBe(false);
  }
});
test.each(levels)(
  "CPU %s targets its own Berserker without mutating the simulation input",
  (level) => {
    const deck = [...starterDeck("Skellige"), card(young), card(brew)];
    let m = start(55, 0, [deck, deck]);
    for (const i of [0, 1] as const) m = confirmOpening(m, i, [], m.seed, 0);
    const side = m.active,
      p = m.players[side],
      q = m.players[other(side)];
    const pool = p.pile.concat(p.hand);
    p.hand = pool.filter((c) => c.id === brew);
    p.pile = pool.filter((c) => c.id !== brew && c.id !== young);
    const source = pool.find((c) => c.id === young)!;
    p.board = [{ ...source, row: "Ranged" }];
    const before = structuredClone(m);
    const move = choose(
      side,
      m.turn,
      ownView(p),
      publicField(q, q.hand.length),
      level,
    );
    expect(m).toEqual(before);
    expect(move).toMatchObject({ kind: "play", row: "Ranged" });
    m = act(m, move, 1).state;
    expect(m.players[side].board[0].instanceId).toBe(source.instanceId);
    expect(m.players[other(side)].board).toEqual([]);
    for (let i = 0; i < 2; i++)
      m = act(m, { kind: "pass", turn: m.turn, side: m.active }, 1).state;
    const after = m.players[side];
    expect(after.mardroeme).toEqual([]);
    expect(after.discard).toContainEqual(source);
    expect(
      [...after.hand, ...after.pile, ...after.board, ...after.discard]
        .map((c) => c.instanceId)
        .sort(),
    ).toEqual(pool.map((c) => c.instanceId).sort());
  },
);
