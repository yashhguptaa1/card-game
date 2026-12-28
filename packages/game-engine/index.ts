import {
  deck,
  valid,
  factionOf,
  rowName,
  type Faction,
  rows,
  weatherNames,
  type Row,
  type Card,
} from "../cards";
import {
  leaders,
  leaderFor,
  type LeaderId,
  type LeaderEffect,
} from "./leaders";
export type Side = 0 | 1;
export const other = (s: Side): Side => (s === 0 ? 1 : 0);
export type Unit = Card & { row: Row; source?: Card; owner?: Side };
export function ordinaryTarget(card: Card) {
  return card.type === "unit" && !card.hero;
}
export type Field = {
  discard?: Card[];
  leader?: LeaderId;
  cancelled?: boolean;
  doubleSpies?: boolean;
  randomMedic?: boolean;
  board: Unit[];
  weather: Row[];
  horns: Row[];
  mardroeme?: Row[];
  storm?: boolean;
};
export function strength(board: Unit[], index: number, field?: Field) {
  const unit = board[index];
  if (!ordinaryTarget(unit)) return unit.power;
  let horn = false;
  let morale = 0,
    bonds = 0;
  board.forEach((ally, i) => {
    if (ally.row !== unit.row) return;
    if (i !== index && ally.abilities.includes("Commander's Horn")) horn = true;
    if (i !== index && ally.abilities.includes("Morale Boost")) morale++;
    if (
      unit.bondGroup &&
      unit.bondGroup === ally.bondGroup &&
      ordinaryTarget(ally)
    )
      bonds++;
  });
  const base = field?.weather.includes(unit.row)
    ? !field.cancelled && field.leader === "sk_king_bran"
      ? Math.ceil(unit.power / 2)
      : 1
    : unit.power;
  return (
    (base * Math.max(1, bonds) + morale) *
    (field?.doubleSpies && unit.abilities.includes("Spy") ? 2 : 1) *
    (horn || field?.horns.includes(unit.row) ? 2 : 1)
  );
}
export const total = (board: Unit[], field?: Field) =>
  board.reduce((sum, _, i) => sum + strength(board, i, field), 0);
export { leaders, leaderFor, type LeaderId, type Leader } from "./leaders";
export type Player = Field & {
  inspected?: string[];
  faction: Faction;
  leader: LeaderId;
  used: boolean;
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
  notices: string[];
  bonuses: string[];
  history: [number, number][];
  result: Side | "draw" | null;
  turn: number;
};
export type Action = { side: Side; turn: number } & (
  | {
      kind: "play";
      index: number;
      revival?: string;
      target?: number;
      row?: Row;
    }
  | {
      kind: "leader";
      leader: LeaderId;
      row?: Row;
      weatherId?: string;
      pick?: number;
      take?: string;
      drop?: number[];
    }
  | { kind: "pass" | "timeout" }
);
export function start(
  seed: number,
  now: number,
  decks: [Card[], Card[]] = [deck(0), deck(1)],
  selected?: [LeaderId, LeaderId],
): Match {
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function player(side: Side): Player {
    const source = decks[side];
    if (!valid(source)) throw new Error("Invalid deck for side " + side);
    const faction = factionOf(source);
    const pile = structuredClone(source).map((card, i) => ({
      ...card,
      instanceId: side + "-" + i,
    }));
    for (let i = pile.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [pile[i], pile[j]] = [pile[j], pile[i]];
    }
    return {
      faction,
      leader: leaderFor(faction, selected?.[side]).id,
      used: false,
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
  const effects = players.map(
    (p) => leaderFor(p.faction, p.leader).effect.kind,
  );
  for (const i of [0, 1] as const)
    players[i].cancelled = effects[other(i)] === "cancel";
  const activeEffects = effects.filter((_, i) => !players[i].cancelled);
  for (const [i, p] of players.entries()) {
    p.doubleSpies = activeEffects.includes("spies");
    p.randomMedic = activeEffects.includes("random");
    if (!p.cancelled && effects[i] === "extra" && p.pile.length)
      p.hand.push(p.pile.shift()!);
  }
  const starter = random() < 0.5 ? 0 : 1;
  return {
    players,
    starter,
    active: starter,
    deadline: null,
    phase: "mulligan",
    confirmed: [false, false],
    seed,
    notices: [],
    bonuses: [],
    history: [],
    result: null,
    turn: 0,
  };
}
export function openingChooser(m: Match): Side | null {
  const [a, b] = m.players.map((p) => p.faction === "Scoia'tael");
  return a === b ? null : a ? 0 : 1;
}
export function tieAdvantage(a: Faction, b: Faction) {
  return (
    Number(a === "Nilfgaardian Empire") - Number(b === "Nilfgaardian Empire")
  );
}
export function confirmOpening(
  state: Match,
  side: Side,
  indices: number[],
  seed: number,
  now: number,
  leader: LeaderId = state.players[side]?.leader,
  first?: Side,
): Match {
  if (
    leader !== state.players[side]?.leader ||
    state.phase !== "mulligan" ||
    state.seed !== seed ||
    state.confirmed[side] !== false
  )
    return state;
  const chooser = openingChooser(state);
  if (chooser === side ? first !== 0 && first !== 1 : first !== undefined)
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
  if (first !== undefined) {
    next.active = next.starter = first;
    next.bonuses = [
      player.faction + " chose " + (first === 0 ? "you" : "CPU") + " to start",
    ];
  }
  player.leader = leader;
  next.confirmed[side] = true;
  if (next.confirmed.every(Boolean)) {
    next.phase = "playing";
    next.deadline = now + 60000;
  }
  return next;
}
export type Choice = {
  pick?: number;
  take?: string;
  burn?: Row;
  weatherId?: string;
  revival?: string;
  chain?: { index: number; row: Row }[];
  row?: Row;
  target?: number;
  label: string;
};
type Revival = { index: number; row: Row };
function revivalOptions(discard: Card[], chain: Revival[] = []): Choice[] {
  const options: Choice[] = [];
  discard.forEach((unit, index) => {
    if (!ordinaryTarget(unit) || chain.some((step) => step.index === index))
      return;
    for (const row of unit.eligibleRows) {
      const next = [...chain, { index, row }];
      if (unit.abilities.includes("Medic")) {
        const further = revivalOptions(discard, next);
        if (further.length) {
          options.push(...further);
          continue;
        }
      }
      const label = next
        .map(
          (step) =>
            discard[step.index].name +
            " #" +
            (step.index + 1) +
            " · " +
            rowName(step.row),
        )
        .join(" → ");
      options.push({
        chain: next,
        revival: JSON.stringify(next),
        label: "Revive " + label,
      });
    }
  });
  return options;
}
export function choices(
  card: Card,
  field: Field & { discard?: Card[] },
): Choice[] {
  if (card.abilities.includes("Medic")) {
    if (field.randomMedic && field.discard?.some(ordinaryTarget))
      return card.eligibleRows.map((row) => ({
        row,
        label: "Revive a random unit",
      }));
    const options = revivalOptions(field.discard ?? []);
    if (options.length)
      return card.eligibleRows.flatMap((row) =>
        options.map((option) => ({ ...option, row })),
      );
  }
  if (card.special === "Decoy")
    return field.board.flatMap((unit, target) =>
      ordinaryTarget(unit) && !token(unit)
        ? [
            {
              target,
              label:
                "Return " +
                unit.name +
                " · " +
                rowName(unit.row) +
                " #" +
                (target + 1),
            },
          ]
        : [],
    );
  if (card.special === "Mardroeme")
    return rows
      .filter(
        (row) => !field.horns.includes(row) && !field.mardroeme?.includes(row),
      )
      .map((row) => ({ row, label: "Transform on " + rowName(row) }));
  if (card.special === "Commander's Horn")
    return rows
      .filter(
        (row) => !field.horns.includes(row) && !field.mardroeme?.includes(row),
      )
      .map((row) => ({ row, label: "Double " + rowName(row) }));
  if (card.special) return [{ label: "Play " + card.name }];
  return card.eligibleRows.map((row) => ({
    row,
    label: "Play to " + rowName(row),
  }));
}
// Replace the face, preserving the original collectible for every zone exit.
function transform(field: Field, row: Row) {
  if (
    !field.mardroeme?.includes(row) &&
    !field.board.some((c) => c.row === row && c.abilities.includes("Mardroeme"))
  )
    return;
  field.board = field.board.map((unit): Unit => {
    if (unit.row !== row || !unit.abilities.includes("Berserker")) return unit;
    const young = unit.id === "sk_young_berserker";
    const id = young
      ? "sk_transformed_young_vildkaarl"
      : "sk_transformed_vildkaarl";
    return {
      ...unit,
      source: unplace(unit),
      id,
      referenceId: id,
      limit: 0,
      name: young ? "Transformed Young Vildkaarl" : "Transformed Vildkaarl",
      power: young ? 8 : 14,
      abilities: young ? ["Tight Bond"] : ["Morale Boost"],
      ...(young ? { bondGroup: "transform_young_vildkaarl" } : {}),
    };
  });
}
function unplace({ row, owner, source, ...card }: Unit) {
  return source ?? card;
}
// Summons have their own identities and never enter collection zones.
function token(c: Card) {
  return c.id === "sk_hemdall" || c.id === "neu_bovine_defense_force";
}
function avenge(field: Field, card: Card) {
  if (!card.abilities.includes("Summon Avenger")) return;
  const hero = card.id === "sk_kambi",
    id = hero ? "sk_hemdall" : "neu_bovine_defense_force";
  field.board.push({
    id,
    referenceId: id,
    name: hero ? "Hemdall" : "Bovine Defense Force",
    type: "unit",
    hero,
    power: hero ? 11 : 8,
    abilities: [],
    row: "Melee",
    eligibleRows: ["Melee"],
    limit: 0,
    rarity: hero ? "legendary" : "rare",
    faction: card.faction,
    instanceId: card.instanceId + "-token-" + field.board.filter(token).length,
  });
}
function destroy(field: Field, targets: Unit[], discard: Card[]) {
  field.board = field.board.filter((c) => !targets.includes(c));
  for (const c of targets) {
    if (!token(c)) discard.push(unplace(c));
    avenge(field, c);
  }
}
function burnAll(own: Field, enemy: Field, spent: Card[], removed: Card[]) {
  const fields = [own, enemy];
  const values = fields.map((f) =>
    f.board.map((c, i) => (ordinaryTarget(c) ? strength(f.board, i, f) : -1)),
  );
  const max = Math.max(-1, ...values.flat());
  if (max >= 0)
    fields.forEach((f, i) =>
      destroy(
        f,
        f.board.filter((_, j) => values[i][j] === max),
        i === 0 ? spent : removed,
      ),
    );
}
// Only called with an engine-validated choice or a generated CPU candidate.
export function resolve(card: Card, choice: Choice, own: Field, enemy: Field) {
  const spent: (Card & { owner?: Side })[] = [],
    removed: (Card & { owner?: Side })[] = [];
  let returned: (Card & { owner?: Side }) | undefined;
  if (!card.special) own.board.push({ ...card, row: choice.row! });
  else if (card.special === "Decoy") {
    const unit = own.board[choice.target!];
    if (!token(unit)) returned = unplace(unit);
    own.board[choice.target!] = { ...card, row: unit.row };
  } else {
    spent.push(card);
    if (card.special === "Commander's Horn") own.horns.push(choice.row!);
    else if (card.special === "Mardroeme") {
      own.mardroeme = [...(own.mardroeme ?? []), choice.row!];
      transform(own, choice.row!);
    } else if (card.special === "Scorch") {
      burnAll(own, enemy, spent, removed);
    } else
      for (const f of [own, enemy]) {
        if (card.special === "Clear Weather") {
          f.weather = [];
          f.storm = false;
        } else if (card.special === "Skellige Storm") {
          f.storm = true;
          for (const row of ["Ranged", "Siege"] as const)
            if (!f.weather.includes(row)) f.weather.push(row);
        } else {
          const row = rows.find((r) => weatherNames[r] === card.special)!;
          if (!f.weather.includes(row)) f.weather.push(row);
        }
      }
  }
  return { spent, removed, returned };
}
function recruits(source: Card, candidate: Card) {
  // Shield Maidens only have Tight Bond. This one-way call is independent of their group.
  if (source.id === "sk_cerys")
    return candidate.id === "sk_clan_drummond_shield_maiden";
  return (
    !!source.musterGroup &&
    candidate.musterGroup === source.musterGroup &&
    candidate.id !== "neu_gaunter_odimm"
  );
}
export function deploy(
  card: Card,
  choice: Choice,
  side: Side,
  own: Field,
  enemy: Field,
  zones: { hand: Card[]; pile: Card[]; discard: Card[] },
  seed: number,
  events: string[],
) {
  const chain = [...(choice.chain ?? [])];
  if (own.randomMedic && card.abilities.includes("Medic")) {
    const pool = zones.discard
      .map((c, index) => ({ c, index }))
      .filter(({ c }) => ordinaryTarget(c));
    while (pool.length) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const [{ c, index }] = pool.splice(
        Math.floor((seed / 4294967296) * pool.length),
        1,
      );
      chain.push({ index, row: c.eligibleRows[0] });
      if (!c.abilities.includes("Medic")) break;
    }
  }

  // Choice indices refer to the original discard. Remove each target when its Medic resolves.
  const original = chain.length ? zones.discard.slice() : [];
  for (let i = 0; i <= chain.length; i++) {
    const step = i === 0 ? undefined : chain[i - 1];
    const unit = step ? original[step.index] : card;
    const row = step ? step.row : choice.row!;
    if (step) {
      const offset = chain
        .slice(0, i - 1)
        .filter((prev) => prev.index < step.index).length;
      zones.discard.splice(step.index - offset, 1);
      events.push("Revived " + unit.name);
    }
    if (unit.abilities.includes("Spy")) {
      enemy.board.push({ ...unit, row, owner: side });
      const draws = zones.pile.splice(0, 2);
      zones.hand.push(...draws);
      events.push("Drew " + draws.length);
      continue;
    }
    own.board.push({ ...unit, row });
    transform(own, row);
    const opposing = enemy.discard ?? [];
    if (unit.abilities.includes("Global Scorch"))
      burnAll(own, enemy, zones.discard, opposing);
    if (unit.abilities.some((a) => a.startsWith("Row Scorch")))
      destroy(enemy, scorchTargets(enemy, row), opposing);
    if (!unit.musterGroup) continue;
    const names: string[] = [];
    for (const zone of [zones.hand, zones.pile]) {
      for (let j = zone.length - 1; j >= 0; j--) {
        if (!recruits(unit, zone[j])) continue;
        const [ally] = zone.splice(j, 1);
        own.board.push({ ...ally, row: ally.eligibleRows[0] });
        names.push(ally.name);
      }
    }
    events.push("Summoned " + (names.join(", ") || "0"));
    for (let j = zones.pile.length - 1; j > 0; j--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const k = Math.floor((seed / 4294967296) * (j + 1));
      [zones.pile[j], zones.pile[k]] = [zones.pile[k], zones.pile[j]];
    }
  }
}
type LeaderView = Field &
  Pick<Player, "faction" | "leader" | "used" | "passed"> & {
    pile?: Card[];
    remaining?: Card[];
    hand?: Card[];
    discard?: Card[];
  };
type OpponentView = Field & { discard?: Card[]; cards?: number; hand?: Card[] };
function scorchTargets(enemy: Field, row: Row) {
  const units = enemy.board.filter((c) => c.row === row);
  if (total(units, enemy) < 10) return [];
  const eligible = units.filter(ordinaryTarget);
  const powers = eligible.map((c) =>
    strength(enemy.board, enemy.board.indexOf(c), enemy),
  );
  const top = Math.max(...powers);
  return eligible.filter((_, i) => powers[i] === top);
}
function optimize(field: Field) {
  const board = field.board.slice();
  for (const [i, unit] of board.entries()) {
    if (!unit.abilities.includes("Agile")) continue;
    for (const row of unit.eligibleRows) {
      const before = strength(board, i, field),
        previous = board[i];
      board[i] = { ...unit, row };
      if (strength(board, i, field) <= before) board[i] = previous;
    }
  }
  return board;
}
export function leaderOptions(
  side: Side,
  p: LeaderView,
  enemy?: OpponentView,
): Choice[] {
  const def = leaders.find((l) => l.id === p.leader && l.faction === p.faction);
  if (!def || p.cancelled || p.used || p.passed || def.passive) return [];
  const effect: LeaderEffect = def.effect;
  const pile = p.pile ?? p.remaining ?? [];
  const one = (legal: boolean, label: string): Choice[] =>
    legal ? [{ label }] : [];
  switch (effect.kind) {
    case "weather":
      return [...new Map(pile.map((c) => [c.id, c])).values()]
        .filter((c) =>
          effect.row
            ? c.special === weatherNames[effect.row]
            : c.special === "Skellige Storm" ||
              c.special === "Clear Weather" ||
              (!!c.special && Object.values(weatherNames).includes(c.special)),
        )
        .map((c) => ({ weatherId: c.id, label: "Play " + c.name }))
        .sort((a, b) => a.label.localeCompare(b.label));
    case "horn":
      return p.mardroeme?.includes(effect.row) ||
        p.horns.includes(effect.row) ||
        !p.board.some((c) => c.row === effect.row && ordinaryTarget(c))
        ? []
        : [{ row: effect.row, label: "Double " + rowName(effect.row) }];
    case "burn":
      return enemy && scorchTargets(enemy, effect.row).length
        ? [{ burn: effect.row, label: "Scorch " + rowName(effect.row) }]
        : [];
    case "clear":
      return one(p.weather.length > 0, "Clear weather");
    case "peek":
      return one(
        (enemy?.cards ?? enemy?.hand?.length ?? 0) > 0,
        "Inspect hand",
      );
    case "shuffle":
      return one(
        !!(p.discard?.length || enemy?.discard?.length),
        "Shuffle both discards",
      );
    case "agile":
      return one(
        optimize(p).some((c, i) => c.row !== p.board[i].row),
        "Move Agile units",
      );
    case "restore":
    case "steal": {
      const pool = (effect.kind === "restore" ? p : enemy)?.discard ?? [];
      return pool.flatMap((card, index) =>
        ordinaryTarget(card)
          ? [{ pick: index, label: "Take " + card.name + " #" + (index + 1) }]
          : [],
      );
    }
    case "tutor":
      return (p.hand?.length ?? 0) < 2
        ? []
        : [...new Map(pile.map((c) => [c.id, c])).values()]
            .sort((a, b) => a.id.localeCompare(b.id))
            .map((c) => ({ take: c.id, label: "Draw " + c.name }));
    default:
      return [];
  }
}
// Only generated choices enter this shared battlefield simulation.
export function applyLeader(
  option: Choice,
  own: Field,
  enemy: Field,
  pile: Card[],
) {
  if (option.row) {
    own.horns.push(option.row);
    return;
  }
  if (option.weatherId) {
    const index = pile.findIndex((c) => c.id === option.weatherId);
    if (index < 0) throw Error("Missing leader weather");
    const [card] = pile.splice(index, 1);
    resolve(card, option, own, enemy);
    return card;
  }
  if (option.burn) {
    const targets = scorchTargets(enemy, option.burn);
    destroy(enemy, targets, enemy.discard ?? []);
  } else if (own.leader) {
    const kind = leaders.find((l) => l.id === own.leader)?.effect.kind;
    if (kind === "clear") {
      own.weather = [];
      enemy.weather = [];
      own.storm = enemy.storm = false;
    }
    if (kind === "agile") own.board = optimize(own);
  }
}
function shuffleCards(cards: Card[], seed: number) {
  for (let i = cards.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}
function activate(m: Match, a: Extract<Action, { kind: "leader" }>) {
  const p = m.players[a.side],
    q = m.players[other(a.side)];
  const option = leaderOptions(a.side, p, q).find(
    (c) =>
      c.row === a.row &&
      c.weatherId === a.weatherId &&
      c.pick === a.pick &&
      c.take === a.take,
  );
  if (!option || a.leader !== p.leader) return;
  const def = leaderFor(p.faction, p.leader),
    kind = def.effect.kind;
  if (kind !== "tutor" && a.drop !== undefined) return;
  const seed = m.seed ^ m.turn;
  if (kind === "tutor") {
    const drop = a.drop;
    if (
      !Array.isArray(drop) ||
      drop.length !== 2 ||
      drop[0] === drop[1] ||
      ![...drop].every((i) => Number.isInteger(i) && p.hand[i])
    )
      return;
    for (const index of [...drop].sort((x, y) => y - x))
      p.discard.push(...p.hand.splice(index, 1));
    p.hand.push(
      ...p.pile.splice(
        p.pile.findIndex((c) => c.id === option.take),
        1,
      ),
    );
  } else if (kind === "restore" || kind === "steal") {
    const pool = (kind === "restore" ? p : q).discard;
    p.hand.push(...pool.splice(option.pick!, 1));
  } else if (kind === "peek") {
    const cards = q.hand.slice();
    shuffleCards(cards, seed);
    p.inspected = cards.slice(0, 3).map((c) => c.name);
  } else if (kind === "shuffle") {
    m.players.forEach((player, i) => {
      player.pile.push(...player.discard.splice(0));
      shuffleCards(player.pile, seed ^ i);
    });
  } else {
    const weather = applyLeader(option, p, q, p.pile);
    if (weather) p.discard.push(weather);
  }
  p.used = true;
  return (
    def.name +
    " / " +
    (kind === "tutor" ? "Exchanged two cards for one" : option.label)
  );
}
export function retainable(unit: Unit, side: Side) {
  return (
    ordinaryTarget(unit) && (unit.owner === undefined || unit.owner === side)
  );
}
function betweenRounds(m: Match, scores: [number, number]) {
  const kept = new Set<Unit>();
  for (const side of [0, 1] as const) {
    const player = m.players[side];
    const who = (side ? "CPU" : "You") + " · " + player.faction;
    if (
      player.faction === "Northern Realms" &&
      scores[side] > scores[other(side)] &&
      player.pile.length
    ) {
      player.hand.push(player.pile.shift()!);
      m.bonuses.push(who + " drew 1");
    }
    if (player.faction === "Monsters") {
      const pool = player.board.filter((unit) => retainable(unit, side));
      let random = m.seed;
      for (let i = 0; i < m.history.length * 2 + side; i++)
        random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
      const unit = pool[Math.floor((random / 4294967296) * pool.length)];
      if (unit) {
        kept.add(unit);
        m.bonuses.push(who + " kept " + unit.name);
      }
    }
  }
  return kept;
}
// Run after both sides have discarded and cleared weather. Each side has its own seeded stream.
function reviveSkellige(m: Match) {
  for (const side of [0, 1] as const) {
    const p = m.players[side];
    if (p.faction !== "Skellige") continue;
    const pool = p.discard.filter(ordinaryTarget);
    let seed = m.seed ^ Math.imul(side + 1, 0x9e3779b9);
    const selected: Card[] = [];
    while (pool.length && selected.length < 2) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const [card] = pool.splice(
        Math.floor((seed / 4294967296) * pool.length),
        1,
      );
      selected.push(card);
      p.discard.splice(p.discard.indexOf(card), 1);
    }
    const notes: string[] = [];
    for (const card of selected) {
      const choice = choices(card, p)[0];
      deploy(card, choice, side, p, m.players[other(side)], p, seed, notes);
    }
    m.bonuses.push(
      (side ? "CPU" : "You") +
        " / Skellige: " +
        (selected.length
          ? "revived " + selected.map((c) => c.name).join(", ")
          : "no eligible units"),
      ...notes,
    );
  }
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
  if (p.passed) return ignored;
  if (!expired && a.kind === "leader") {
    const message = activate(m, a);
    if (!message) return ignored;
    events.push(message);
  } else if (!expired && a.kind === "play") {
    if (!Number.isInteger(a.index) || !p.hand[a.index]) return ignored;
    const card = p.hand[a.index];
    const row =
      a.row === undefined && card.eligibleRows.length === 1
        ? card.eligibleRows[0]
        : a.row;
    const choice = choices(card, p).find(
      (c) => c.row === row && c.target === a.target && c.revival === a.revival,
    );
    if (!choice) return ignored;
    const enemy = m.players[other(a.side)];
    p.hand.splice(a.index, 1);
    events.push("played " + card.name);
    if (card.special) {
      const { spent, removed, returned } = resolve(card, choice, p, enemy);
      p.discard.push(...spent);
      enemy.discard.push(...removed);
      if (returned) p.hand.push(returned);
    } else deploy(card, choice, a.side, p, enemy, p, m.seed ^ m.turn, events);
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
        !leaderOptions(
          player === left ? 0 : 1,
          player,
          player === left ? right : left,
        ).length &&
        !player.hand.some((card) => choices(card, player).length)
      ) {
        player.passed = true;
        events.push(
          (player === left ? "You" : "CPU") +
            (player.hand.length
              ? " passed (no legal play)"
              : " passed (empty hand)"),
        );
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
    const advantage = x === y ? tieAdvantage(left.faction, right.faction) : 0;
    const outcome = x - y + advantage;
    if (outcome >= 0) left.wins++;
    if (outcome <= 0) right.wins++;
    const finished = left.wins >= 2 || right.wins >= 2;
    m.bonuses = advantage
      ? [(advantage > 0 ? "You" : "CPU") + " / Nilfgaard won the tie"]
      : [];
    const retained = finished ? undefined : betweenRounds(m, [x, y]);

    for (const player of m.players)
      for (const unit of player.board.splice(0)) {
        if (retained?.has(unit)) {
          player.board.push(unit);
          continue;
        }
        if (!token(unit)) player.discard.push(unplace(unit));
        if (!finished) avenge(player, unit);
      }
    for (const player of m.players) {
      player.weather = [];
      player.horns = [];
      player.mardroeme = [];
      player.storm = false;
    }
    if (!finished && m.history.length === 2) reviveSkellige(m);
    events.push(...m.bonuses);
    if (finished) {
      m.result =
        left.wins === right.wins ? "draw" : left.wins > right.wins ? 0 : 1;
      m.phase = "finished";
      m.deadline = null;
      events.push("match ended");
      break;
    }
    m.active = m.starter =
      outcome === 0 ? other(m.starter) : outcome > 0 ? 0 : 1;
    for (const player of m.players) {
      player.passed = false;
    }
  }
  m.notices = [
    (a.side ? "CPU" : "You") + " \u00b7 " + events.join(" \u00b7 "),
    ...m.notices,
  ].slice(0, 2);
  return { state: m, events };
}
