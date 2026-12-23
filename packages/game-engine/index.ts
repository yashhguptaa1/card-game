import { deck, rows, weatherNames, type Row, type Card } from "../cards";
export type Side = 0 | 1;
export const other = (s: Side): Side => (s === 0 ? 1 : 0);
export type Unit = Card & { row: Row };
export function ordinaryTarget(card: Card) {
  return card.type === "unit" && !card.hero;
}
export type Field = { board: Unit[]; weather: Row[]; horns: Row[] };
export function strength(board: Unit[], index: number, field?: Field) {
  const unit = board[index];
  if (!ordinaryTarget(unit)) return unit.power;
  let morale = 0,
    bonds = 0;
  board.forEach((ally, i) => {
    if (ally.row !== unit.row) return;
    if (i !== index && ally.abilities.includes("Morale Boost")) morale++;
    if (
      unit.bondGroup &&
      unit.bondGroup === ally.bondGroup &&
      ordinaryTarget(ally)
    )
      bonds++;
  });
  const base = field?.weather.includes(unit.row) ? 1 : unit.power;
  return (
    (base + morale) *
    Math.max(1, bonds) *
    (field?.horns.includes(unit.row) ? 2 : 1)
  );
}
export const total = (board: Unit[], field?: Field) =>
  board.reduce((sum, _, i) => sum + strength(board, i, field), 0);
export type Player = Field & {
  pile: Card[];
  hand: Card[];

  discard: Card[];
  wins: number;
  passed: boolean;
};
export type Match = {
  players: [Player, Player];
  active: Side;
  starter: Side;
  phase: "mulligan" | "playing" | "finished";
  confirmed: [boolean, boolean];
  seed: number;
  deadline: number | null;
  history: [number, number][];
  result: Side | "draw" | null;
  turn: number;
};
export type Action = { side: Side; turn: number } & (
  | { kind: "play"; index: number; target?: number; row?: Row }
  | { kind: "pass" | "timeout" }
);
export function start(seed: number, now: number): Match {
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function player(side: Side): Player {
    const pile = deck(side);
    for (let i = pile.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [pile[i], pile[j]] = [pile[j], pile[i]];
    }
    return {
      pile,
      hand: pile.splice(0, 10),
      board: [],
      weather: [],
      horns: [],
      discard: [],
      wins: 0,
      passed: false,
    };
  }
  const players: [Player, Player] = [player(0), player(1)];
  const starter = random() < 0.5 ? 0 : 1;
  return {
    players,
    starter,
    active: starter,
    deadline: null,
    phase: "mulligan",
    confirmed: [false, false],
    seed,
    history: [],
    result: null,
    turn: 0,
  };
}
export function confirmOpening(
  state: Match,
  side: Side,
  indices: number[],
  seed: number,
  now: number,
): Match {
  if (
    state.phase !== "mulligan" ||
    state.seed !== seed ||
    state.confirmed[side] !== false
  )
    return state;
  const { hand, pile } = state.players[side];
  if (
    !Array.isArray(indices) ||
    indices.length > Math.min(2, pile.length) ||
    new Set(indices).size !== indices.length ||
    indices.some((i) => !Number.isInteger(i) || i < 0 || i >= hand.length)
  )
    return state;
  const next = structuredClone(state);
  const player = next.players[side];
  if (indices.length) {
    const slots = [...indices].sort((a, b) => a - b);
    const held = slots.map((i) => player.hand[i]);
    const replacements = player.pile.splice(0, slots.length);
    slots.forEach((slot, i) => (player.hand[slot] = replacements[i]));
    player.pile.push(...held);
    let rng = seed ^ side;
    for (let i = player.pile.length - 1; i > 0; i--) {
      rng = (Math.imul(1664525, rng) + 1013904223) >>> 0;
      const j = Math.floor((rng / 4294967296) * (i + 1));
      [player.pile[i], player.pile[j]] = [player.pile[j], player.pile[i]];
    }
  }
  next.confirmed[side] = true;
  if (next.confirmed.every(Boolean)) {
    next.phase = "playing";
    next.deadline = now + 60000;
  }
  return next;
}
export type Choice = { row?: Row; target?: number; label: string };
export function choices(card: Card, field: Field): Choice[] {
  if (card.special === "Decoy")
    return field.board.flatMap((unit, target) =>
      ordinaryTarget(unit)
        ? [
            {
              target,
              label:
                "Return " + unit.name + " · " + unit.row + " #" + (target + 1),
            },
          ]
        : [],
    );
  if (card.special === "Commander's Horn")
    return rows
      .filter((row) => !field.horns.includes(row))
      .map((row) => ({ row, label: "Double " + row }));
  if (card.special) return [{ label: "Play " + card.name }];
  return card.eligibleRows.map((row) => ({ row, label: "Play to " + row }));
}
function unplace({ row, ...card }: Unit) {
  return card;
}
// Only called with an engine-validated choice or a generated CPU candidate.
export function resolve(card: Card, choice: Choice, own: Field, enemy: Field) {
  const spent: Card[] = [],
    removed: Card[] = [];
  let returned: Card | undefined;
  if (!card.special) own.board.push({ ...card, row: choice.row! });
  else if (card.special === "Decoy") {
    const unit = own.board[choice.target!];
    returned = unplace(unit);
    own.board[choice.target!] = { ...card, row: unit.row };
  } else {
    spent.push(card);
    if (card.special === "Commander's Horn") own.horns.push(choice.row!);
    else if (card.special === "Scorch") {
      const fields = [own, enemy];
      const values = fields.map((f) =>
        f.board.map((unit, i) =>
          ordinaryTarget(unit) ? strength(f.board, i, f) : -1,
        ),
      );
      const max = Math.max(-1, ...values.flat());
      if (max >= 0)
        fields.forEach((f, s) => {
          f.board = f.board.filter((unit, i) => {
            if (values[s][i] !== max) return true;
            (s === 0 ? spent : removed).push(unplace(unit));
            return false;
          });
        });
    } else
      for (const f of [own, enemy]) {
        if (card.special === "Clear Weather") f.weather = [];
        else {
          const row = rows.find((r) => weatherNames[r] === card.special)!;
          if (!f.weather.includes(row)) f.weather.push(row);
        }
      }
  }
  return { spent, removed, returned };
}
export function act(state: Match, a: Action, now: number) {
  const events: string[] = [];
  const ignored = { state, events };
  if (
    state.deadline === null ||
    a.side !== state.active ||
    a.turn !== state.turn
  )
    return ignored;
  const expired = now >= state.deadline;
  if (!expired && a.kind === "timeout") return ignored;
  const m = structuredClone(state);
  const p = m.players[a.side];
  if (!expired && a.kind === "play") {
    if (!Number.isInteger(a.index) || !p.hand[a.index]) return ignored;
    const card = p.hand[a.index];
    const row =
      a.row === undefined && card.eligibleRows.length === 1
        ? card.eligibleRows[0]
        : a.row;
    const choice = choices(card, p).find(
      (c) => c.row === row && c.target === a.target,
    );
    if (!choice) return ignored;
    const enemy = m.players[other(a.side)];
    p.hand.splice(a.index, 1);
    const { spent, removed, returned } = resolve(card, choice, p, enemy);
    p.discard.push(...spent);
    enemy.discard.push(...removed);
    if (returned) p.hand.push(returned);
    events.push("played " + card.name);
  } else {
    p.passed = true;
    events.push(expired ? "timed out" : "passed");
  }
  m.turn++;
  m.active = other(a.side);
  const [left, right] = m.players;
  while (true) {
    for (const player of m.players) {
      if (
        !player.passed &&
        !player.hand.some((card) => choices(card, player).length)
      ) {
        player.passed = true;
        events.push("empty hand pass");
      }
    }
    if (!left.passed || !right.passed) {
      if (m.players[m.active].passed) m.active = other(m.active);
      m.deadline = now + 60000;
      break;
    }
    const x = total(left.board, left),
      y = total(right.board, right);
    m.history.push([x, y]);
    events.push("round ended");
    if (x >= y) left.wins++;
    if (y >= x) right.wins++;
    for (const player of m.players)
      player.discard.push(
        ...player.board.splice(0).map(({ row, ...card }) => card),
      );
    for (const player of m.players) {
      player.weather = [];
      player.horns = [];
    }
    if (left.wins >= 2 || right.wins >= 2) {
      m.result =
        left.wins === right.wins ? "draw" : left.wins > right.wins ? 0 : 1;
      m.phase = "finished";
      m.deadline = null;
      events.push("match ended");
      break;
    }
    m.active = m.starter = x === y ? other(m.starter) : x > y ? 0 : 1;
    for (const player of m.players) {
      player.passed = false;
    }
  }
  return { state: m, events };
}
