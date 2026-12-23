import type { Card } from "../cards";
import type { Action, Side } from "../game-engine";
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
): Action {
  const moves = hand
    .map((c, index) => ({ index, power: c.power }))
    .sort((a, b) => a.power - b.power);
  if (!moves.length || (lead > 0 && opponentPassed) || lead >= 10)
    return { side, turn, kind: "pass" };
  const move = moves.find((c) => lead + c.power > 0) ?? moves[moves.length - 1];
  return {
    side,
    turn,
    kind: "play",
    index: move.index,
    row: hand[move.index].eligibleRows[0],
  };
}
