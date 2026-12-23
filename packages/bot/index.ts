import type { Card } from "../cards";
import {
  total,
  choices,
  resolve,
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
export function choose(
  side: Side,
  turn: number,
  hand: Card[],
  lead: number,
  opponentPassed: boolean,
  own: Field,
  enemy: Field,
): Action {
  const clone = (f: Field) => ({
    board: [...f.board],
    weather: [...f.weather],
    horns: [...f.horns],
  });
  const moves = hand
    .flatMap((card, index) =>
      choices(card, own).map((choice) => {
        const a = clone(own),
          b = clone(enemy);
        resolve(card, choice, a, b);
        return {
          index,
          ...choice,
          power: total(a.board, a) - total(b.board, b) - lead,
        };
      }),
    )
    .filter((move) => move.power > 0)
    .sort((a, b) => b.power - a.power);
  if (!moves.length || (lead > 0 && opponentPassed) || lead >= 10)
    return { side, turn, kind: "pass" };
  const move = moves[0];
  return {
    side,
    turn,
    kind: "play",
    index: move.index,
    row: move.row,
    target: move.target,
  };
}
