import { deck, type Row, type Card } from "../cards";
export type Side = 0 | 1;
export const other = (s: Side): Side => (s === 0 ? 1 : 0);
export type Unit = Card & { row: Row };
export function ordinaryTarget(card: Card) {
  return card.type === "unit" && !card.hero;
}
export function strength(board: Unit[], index: number) {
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
  return (unit.power + morale) * Math.max(1, bonds);
}
export const total = (board: Unit[]) =>
  board.reduce((sum, _, i) => sum + strength(board, i), 0);
export type Player = {
  pile: Card[];
  hand: Card[];
  board: Unit[];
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
  { kind: "play"; index: number; row?: Row } | { kind: "pass" | "timeout" }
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
    const eligible = p.hand[a.index].eligibleRows;
    const row = a.row ?? (eligible.length === 1 ? eligible[0] : undefined);
    if (!row || !eligible.includes(row)) return ignored;
    const [card] = p.hand.splice(a.index, 1);
    p.board.push({ ...card, row });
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
      if (!player.passed && !player.hand.length) {
        player.passed = true;
        events.push("empty hand pass");
      }
    }
    if (!left.passed || !right.passed) {
      if (m.players[m.active].passed) m.active = other(m.active);
      m.deadline = now + 60000;
      break;
    }
    const x = total(left.board),
      y = total(right.board);
    m.history.push([x, y]);
    events.push("round ended");
    if (x >= y) left.wins++;
    if (y >= x) right.wins++;
    for (const player of m.players)
      player.discard.push(
        ...player.board.splice(0).map(({ row, ...card }) => card),
      );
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
