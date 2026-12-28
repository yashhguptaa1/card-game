import { starterDeck, type Card } from "../cards";
import {
  total,
  tieAdvantage,
  ordinaryTarget,
  leaderOptions,
  leaders,
  applyLeader,
  retainable,
  choices,
  resolve,
  deploy,
  other,
  type Field,
  type Player,
  type Side,
  type Action,
} from "../game-engine";
export const levels = ["Easy", "Normal", "Hard"] as const;
export type Level = (typeof levels)[number];
// Setup only: score the CPU's own list without consulting the opposing deck.
export function chooseLeader(deck: Card[]) {
  const faction = deck.find((c) => c.faction !== "Neutral")?.faction;
  const options = leaders.filter((l) => l.faction === faction);
  if (!options.length) throw Error("A faction deck is required");
  function value(l: (typeof options)[number]) {
    const e = l.effect;
    if (e.kind === "horn")
      return (
        deck
          .filter((c) => !c.hero && c.eligibleRows.includes(e.row))
          .reduce((n, c) => n + c.power, 0) / 6
      );
    if (e.kind === "weather")
      return deck.some(
        (c) =>
          c.special &&
          [
            "Biting Frost",
            "Skellige Storm",
            "Torrential Rain",
            "Impenetrable Fog",
            "Clear Weather",
          ].includes(c.special),
      )
        ? 3
        : 0;
    if (e.kind === "agile")
      return deck.filter((c) => c.abilities.includes("Agile")).length;
    if (e.kind === "extra" || e.kind === "resist") return 6;
    if (e.kind === "steal" || e.kind === "restore") return 5;
    return 2;
  }
  return options.sort((a, b) => value(b) - value(a))[0].id;
}
export function chooseStarter(side: Side, hand: Card[]): Side {
  return hand.some((c) => c.abilities.includes("Spy")) ? side : other(side);
}
export function mulligan(
  hand: Card[],
  available: number,
  level: Level = "Normal",
) {
  if (level !== "Easy") {
    const groups = new Set<string>();
    return hand
      .map((card, index) => {
        let priority = 0;
        if (card.musterGroup) {
          if (groups.has(card.musterGroup)) priority = 10;
          groups.add(card.musterGroup);
        } else if (card.special === "Clear Weather" || card.special === "Decoy")
          priority = 7;
        else if (
          card.special &&
          card.special !== "Scorch" &&
          !(
            card.special === "Mardroeme" &&
            hand.some((c) => c.abilities.includes("Berserker"))
          ) &&
          card.special !== "Commander's Horn"
        )
          priority = 5;
        else if (
          card.type === "unit" &&
          !card.abilities.length &&
          card.power < 5
        )
          priority = 6;
        return { priority, index };
      })
      .filter((c) => c.priority > 0)
      .sort((a, b) => b.priority - a.priority)
      .slice(0, Math.min(2, available))
      .map((c) => c.index);
  }
  return hand
    .map((card, index) => ({ index, power: card.power }))
    .filter((c) => c.power <= 4)
    .sort((a, b) => a.power - b.power)
    .slice(0, Math.min(2, available))
    .map((c) => c.index);
}
type Public = Omit<Player, "pile" | "hand" | "inspected"> & { cards: number };
type Own = Public & { hand: Card[]; remaining: Card[] };
export function publicField(
  {
    board,
    horns,
    mardroeme,
    storm,
    weather,
    discard,
    faction,
    leader,
    cancelled,
    doubleSpies,
    randomMedic,
    used,
    passed,
    wins,
  }: Omit<Player, "pile" | "hand">,
  cards: number,
): Public {
  return {
    board,
    horns,
    mardroeme,
    storm,
    weather,
    discard,
    faction,
    leader,
    cancelled,
    doubleSpies,
    randomMedic,
    used,
    passed,
    wins,
    cards,
  };
}
export function ownView(p: Player): Own {
  return {
    ...publicField(p, p.hand.length),
    hand: p.hand,
    remaining: [...p.pile].sort((a, b) =>
      a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
    ),
  };
}
function copy(f: Field) {
  return {
    leader: f.leader,
    cancelled: f.cancelled,
    doubleSpies: f.doubleSpies,
    randomMedic: f.randomMedic,
    board: [...f.board],
    horns: [...f.horns],
    mardroeme: [...(f.mardroeme ?? [])],
    storm: f.storm,
    weather: [...f.weather],
  };
}
function margin(a: Field, b: Field) {
  return total(a.board, a) - total(b.board, b);
}
function skelligeValue(field: Field, discard: Card[]) {
  const units = [...field.board, ...discard].filter(ordinaryTarget);
  return (
    (units.reduce((sum, c) => sum + c.power, 0) * Math.min(2, units.length)) /
    Math.max(1, units.length)
  );
}
function retention(board: Field, side: Side) {
  const pool = board.board.filter((c) => retainable(c, side));
  return pool.reduce((sum, c) => sum + c.power, 0) / Math.max(1, pool.length);
}
type Candidate = {
  action: Action;
  field: Field;
  enemy: Field & { discard: Card[] };
  lead: number;
  cost: number;
  value: number;
};
function leaderMoves(side: Side, turn: number, p: Own, q: Public) {
  const kind = leaders.find((l) => l.id === p.leader)?.effect.kind;
  const worth = (c: Card) =>
    c.power +
    (c.hero ? 3 : 0) +
    (c.abilities.includes("Spy") ? 8 : 0) +
    (c.abilities.includes("Medic") ? 5 : 0) +
    (c.abilities.includes("Summon Avenger") ? 7 : 0) +
    (c.musterGroup ? 4 : 0) +
    (c.special ? 3 : 0);
  const drop = p.hand
    .map((c, i) => ({ i, v: worth(c) }))
    .sort((a, b) => a.v - b.v)
    .slice(0, 2);
  return leaderOptions(side, p, q)
    .map((option) => {
      const action: Action = {
        side,
        turn,
        kind: "leader",
        leader: p.leader,
        row: option.row,
        weatherId: option.weatherId,
        pick: option.pick,
        take: option.take,
        drop: option.take ? drop.map((d) => d.i) : undefined,
      };
      let benefit = 0;
      if (option.pick !== undefined)
        benefit = worth((kind === "restore" ? p : q).discard[option.pick]) + 3;
      if (option.take)
        benefit =
          worth(p.remaining.find((c) => c.id === option.take)!) -
          drop.reduce((sum, d) => sum + d.v, 0);
      if (kind === "peek") benefit = Math.min(3, q.cards);
      if (kind === "shuffle")
        benefit =
          (q.faction === "Skellige" ? 5 : 1) * q.discard.length -
          (p.faction === "Skellige" ? 5 : 1) * p.discard.length;
      return { option, action, benefit };
    })
    .sort((a, b) => b.benefit - a.benefit)
    .slice(0, 8);
}
function candidates(side: Side, turn: number, p: Own, q: Public) {
  const moves: Candidate[] = [];
  const final = p.wins === 1 && q.wins === 1;
  function add(
    action: Action,
    a: Field,
    b: Field & { discard: Card[] },
    cost: number,
    reuse = 0,
  ) {
    const lead = margin(a, b) || tieAdvantage(p.faction, q.faction) * 0.5;
    const future =
      (p.wins && lead > 0) || (q.wins && lead < 0)
        ? 0
        : (p.faction === "Monsters"
            ? retention(a, side)
            : p.faction === "Skellige"
              ? skelligeValue(a, p.discard) * 0.5
              : p.faction === "Northern Realms" &&
                  lead > 0 &&
                  p.remaining.length
                ? 4
                : 0) -
          (q.faction === "Monsters"
            ? retention(b, other(side))
            : q.faction === "Skellige"
              ? skelligeValue(b, b.discard) * 0.5
              : q.faction === "Northern Realms" && lead < 0
                ? 3
                : 0);
    const value =
      lead +
      (final ? 0 : future * 0.45) -
      cost * (final ? 0.5 : 4) +
      reuse +
      (cost < 0 ? 3 * (1 - cost) : 0);
    moves.push({ action, field: a, enemy: b, lead, cost, value });
  }
  for (const { option, action, benefit } of leaderMoves(side, turn, p, q)) {
    const a = copy(p),
      b = { ...copy(q), discard: [...q.discard] };
    applyLeader(option, a, b, [...p.remaining]);
    if (
      option.pick !== undefined &&
      leaders.find((l) => l.id === p.leader)?.effect.kind === "steal"
    )
      b.discard.splice(option.pick, 1);
    add(action, a, b, 0.45, benefit);
  }
  const seen = new Set<string>();
  for (const [index, card] of p.hand.entries()) {
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    const targets = choices(card, p);
    // Leave room for later cards even when a Medic has many revival paths.
    // Keep at least one full Medic chain in a bounded sample even if it is last.
    const limit = Math.min(targets.length, 12);
    const chain =
      targets.length > limit
        ? targets.find((t) => (t.chain?.length ?? 0) > 1)
        : undefined;
    const sample = Array.from(
      { length: limit },
      (_, i) => targets[Math.floor((i * targets.length) / limit)],
    );
    if (chain && !sample.includes(chain)) sample[limit - 1] = chain;
    for (let i = 0; i < limit && moves.length < 64; i++) {
      const choice = sample[i];
      const { row, target, revival } = choice;
      const a = copy(p),
        b = { ...copy(q), discard: [...q.discard] };
      let cost = 1,
        reuse = 0;
      if (card.special) {
        const { returned, removed } = resolve(card, choice, a, b);
        if (card.special === "Scorch") b.discard = [...q.discard, ...removed];
        if (returned) {
          cost = 0;
          if (
            returned.abilities.includes("Medic") &&
            p.discard.some((c) => c.type === "unit" && !c.hero)
          )
            reuse = 9;
          else if (returned.abilities.includes("Spy"))
            reuse = 4 * Math.min(2, p.remaining.length);
          else if (!final) reuse = returned.power * 0.5;
        }
      } else {
        const zones = {
          hand: p.hand.filter((_, j) => j !== index),
          pile: [...p.remaining],
          discard: [...p.discard],
        };
        deploy(card, choice, side, a, b, zones, 0, []);
        cost = p.hand.length - zones.hand.length;
        if (!final && card.abilities.includes("Summon Avenger"))
          reuse = card.id === "sk_kambi" ? 8 : 6;
      }
      add(
        { kind: "play", index, side, turn, row, target, revival },
        a,
        b,
        cost,
        reuse,
      );
    }
  }
  return moves;
}
// Model a small plausible hand using only public cards and the faction pool.
function sampleReplies(
  side: Side,
  turn: number,
  p: Own,
  q: Public,
  scenario: number,
): Own {
  const pool = starterDeck(q.faction);
  const visible = [
    ...q.discard,
    ...q.board.filter((c) => c.owner === undefined),
    ...p.board.filter((c) => c.owner === other(side)),
  ];
  for (const c of visible) {
    const i = pool.findIndex((item) => item.id === c.id);
    if (i >= 0) pool.splice(i, 1);
  }
  let rng = Math.imul(turn + 7 + scenario * 101, 2654435761) >>> 0;
  for (let i = pool.length - 1; i > 0; i--) {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((rng / 4294967296) * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return { ...q, hand: pool.splice(0, Math.min(4, q.cards)), remaining: pool };
}
export type DecisionPath =
  | "secured"
  | "no moves"
  | "winning play"
  | "tie"
  | "spy"
  | "protect lead"
  | "concede"
  | "passed opponent"
  | "single option"
  | "search"
  | "direct";
export function choose(
  side: Side,
  turn: number,
  p: Own,
  q: Public,
  level: Level = "Normal",
  trace?: (path: DecisionPath) => void,
): Action {
  const finish = (path: DecisionPath, action: Action) => {
    trace?.(path);
    return action;
  };
  const pass: Action = { side, turn, kind: "pass" };
  const lead = margin(p, q) || tieAdvantage(p.faction, q.faction) * 0.5;
  if (q.passed && (lead > 0 || (lead === 0 && p.wins > q.wins)))
    return finish("secured", pass);
  if (level === "Easy") {
    if (lead >= 10) return pass;
    for (const [index, card] of p.hand.entries()) {
      const options = choices(card, p);
      const option =
        card.special === "Mardroeme"
          ? (options.find((o) =>
              p.board.some(
                (c) => c.row === o.row && c.abilities.includes("Berserker"),
              ),
            ) ?? options[0])
          : options[0];
      if (option)
        return {
          kind: "play",
          side,
          turn,
          index,
          row: option.row,
          target: option.target,
          revival: option.revival,
        };
    }
    return leaderMoves(side, turn, p, q)[0]?.action ?? pass;
  }
  const moves = candidates(side, turn, p, q);
  if (!moves.length) return finish("no moves", pass);
  if (q.passed) {
    const winners = moves
      .filter((m) => m.lead > 0)
      .sort((a, b) => a.cost - b.cost || a.lead - b.lead);
    if (winners.length) return finish("winning play", winners[0].action);
    if (lead === 0 && p.wins === 1) return finish("tie", pass);
  }
  const mustWin = q.wins === 1;
  // A draw engine is worth using early, while there is time to play its draws.
  const spy = moves.find((m) => m.cost < 0);
  if (level !== "Hard" && spy && !q.passed && p.cards >= 2 && lead >= -8)
    return finish("spy", spy.action);
  const ahead = p.wins > q.wins;
  // A public leader can undo an apparently safe lead without spending a card.
  const counter =
    level === "Hard" &&
    !q.passed &&
    leaderOptions(
      other(side),
      {
        ...q,
        remaining: starterDeck(q.faction).filter(
          (c) => !q.discard.some((d) => d.id === c.id),
        ),
      },
      p,
    ).some((option) => {
      const a = copy(p),
        b = copy(q);
      applyLeader(option, b, a, starterDeck(q.faction));
      return margin(a, b) <= 0;
    });
  if (
    !counter &&
    !(level === "Hard" && spy && p.cards >= 2) &&
    !q.passed &&
    !mustWin &&
    lead >= 10 &&
    p.cards <= q.cards + 1
  )
    return finish("protect lead", pass);
  const recovery = moves.some(
    (move) => move.lead >= -2 && move.lead - lead >= 10,
  );
  if (
    !mustWin &&
    !recovery &&
    !(level === "Hard" && !q.passed && spy && p.cards >= 2 && lead >= -8) &&
    lead < 0 &&
    p.cards < q.cards &&
    -lead >= (ahead ? 7 : 14)
  )
    return finish("concede", pass);
  moves.sort((a, b) => b.value - a.value);
  const search = level === "Hard" && !q.passed && moves.length > 1;
  if (search) {
    const samples = [0, 1].map((scenario) =>
      sampleReplies(side, turn, p, q, scenario),
    );
    const top = moves.slice(0, 6);
    for (const move of top) {
      for (const sampled of samples) {
        const replies = candidates(
          other(side),
          turn + 1,
          { ...sampled, ...move.enemy },
          { ...publicField(p, p.cards), ...move.field },
        );
        const worst = Math.max(
          -move.lead,
          ...replies.map((reply) => reply.lead),
        );
        // An empty public hand leaves only the visible leader or a pass.
        const weight = q.cards === 0 ? 1 : 0.6;
        move.value -= (weight * (worst + move.lead)) / samples.length;
      }
    }
    top.sort((a, b) => b.value - a.value);
    moves[0] = top[0];
  }
  trace?.(
    q.passed
      ? "passed opponent"
      : search
        ? "search"
        : level === "Hard"
          ? "single option"
          : "direct",
  );
  const best = moves[0];
  if (lead >= 0 && best.lead <= lead && best.cost >= 1) return pass;
  if (q.passed && best.lead <= lead && best.cost >= 0) return pass;
  return best.action;
}
