import type { Card } from "../cards";
import {
  total,
  leaderOptions,
  retainable,
  type Player,
  choices,
  resolve,
  deploy,
  type Field,
  type Unit,
  type Action,
  type Side,
} from "../game-engine";
export function mulligan(hand: Card[], available: number) {
  return hand
    .map((card, index) => ({ index, power: card.power }))
    .filter((c) => c.power <= 4)
    .sort((a, b) => a.power - b.power)
    .slice(0, Math.min(2, available))
    .map((c) => c.index);
}
export function publicField({ board, horns, weather }: Field): Field {
  return { board, horns, weather };
}
export function choose(
  side: Side,
  turn: number,
  hand: Card[],
  lead: number,
  opponentPassed: boolean,
  own: Field & Partial<Player>,
  enemy: Field,
): Action {
  const clone = (f: Field) => ({
    board: [...f.board],
    weather: [...f.weather],
    horns: [...f.horns],
  });
  const bonus = (field: Field, margin: number) => {
    if (own.faction === "Northern Realms")
      return margin > 0 && own.pile?.length && own.wins === 0 ? 2 : 0;
    const pool = field.board.filter((unit) => retainable(unit, side));
    return pool.length && !(margin > 0 && own.wins === 1)
      ? (pool.reduce((sum, c) => sum + c.power, 0) / pool.length) * 0.3
      : 0;
  };
  const score = (a: Field, b: Field) => {
    const margin = total(a.board, a) - total(b.board, b);
    return margin - lead + bonus(a, margin) - bonus(own, lead);
  };
  const moves = hand
    .flatMap((card, index) =>
      choices(card, own).map((choice) => {
        const a = clone(own),
          b = clone(enemy);
        const zones = {
          hand: hand.filter((_, i) => i !== index),
          discard: [...(own.discard ?? [])],
          pile: [...(own.pile ?? [])].sort((x, y) => x.id.localeCompare(y.id)),
        };
        if (card.special) resolve(card, choice, a, b);
        else deploy(card, choice, side, a, b, zones, 0, []);
        const advantage = zones.hand.length - hand.length + 1;
        return {
          index,
          ...choice,
          power: score(a, b) + advantage * 4,
        };
      }),
    )
    .filter((move) => move.power > 0)
    .sort((a, b) => b.power - a.power);
  if (lead > 0 && opponentPassed) return { side, turn, kind: "pass" };
  if (own.leader && own.faction) {
    let best = moves[0]?.power ?? 0;
    let activation: Action | undefined;
    for (const option of leaderOptions(side, {
      ...own,
      faction: own.faction,
      leader: own.leader,
      used: !!own.used,
      passed: !!own.passed,
    })) {
      const a = clone(own),
        b = clone(enemy);
      if (option.row) a.horns.push(option.row);
      else {
        a.weather = [];
        b.weather = [];
      }
      const gain = score(a, b);
      if (gain > 0 && gain + 2 > best) {
        best = gain + 2;
        activation = {
          kind: "leader",
          side,
          turn,
          leader: own.leader,
          row: option.row,
        };
      }
    }
    if (activation) return activation;
  }
  if (!moves.length || lead >= 10) return { side, turn, kind: "pass" };
  const move = moves[0];
  return {
    side,
    turn,
    kind: "play",
    index: move.index,
    row: move.row,
    target: move.target,
    revival: move.revival,
  };
}
