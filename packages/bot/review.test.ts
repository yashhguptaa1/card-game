import { test, expect } from "vitest";
import { deck } from "../cards";
import { start, act, confirmOpening, other, type Side } from "../game-engine";
import {
  choose,
  mulligan,
  ownView,
  publicField,
  type DecisionPath,
} from "./index";

test("paired Hard versus Normal and same-position action audit", () => {
  const paths: Partial<Record<DecisionPath, number>> = {};
  const times: number[] = [];
  let changes = 0,
    decisionCount = 0;
  const changedByPath: Record<string, number> = {};
  const scores: Record<string, number[]> = {};
  const sides = [0, 1] as const;
  for (const left of sides)
    for (const right of sides) {
      const record = (scores[left + "-" + right] = [0, 0, 0]);
      for (let seed = 1000; seed < 1100; seed++)
        for (const hard of sides) {
          let m = start(seed, 0, [deck(left), deck(right)]);
          for (const s of sides) {
            const p = m.players[s];
            m = confirmOpening(
              m,
              s,
              mulligan(p.hand, p.pile.length),
              m.seed,
              0,
            );
          }
          while (m.result === null && m.turn < 90) {
            const s = m.active,
              q = m.players[other(s)];
            const own = ownView(m.players[s]),
              enemy = publicField(q, q.hand.length);
            const normal = choose(s, m.turn, own, enemy);
            let action = normal;
            if (hard === s) {
              const begin = performance.now();
              let route = "unknown";
              action = choose(s, m.turn, own, enemy, "Hard", (path) => {
                route = path;
                paths[path] = (paths[path] ?? 0) + 1;
              });
              times.push(performance.now() - begin);
              decisionCount++;
              if (JSON.stringify(action) !== JSON.stringify(normal)) {
                changes++;
                changedByPath[route] = (changedByPath[route] ?? 0) + 1;
              }
            }
            const next = act(m, action, 0).state;
            if (next.turn !== m.turn + 1) throw Error("Invalid move");
            m = next;
          }
          expect(m.result).not.toBeNull();
          record[m.result === hard ? 0 : m.result === "draw" ? 1 : 2]++;
        }
    }
  times.sort((a, b) => a - b);
  expect(Object.values(paths).reduce((a, b) => a + b, 0)).toBe(decisionCount);
  expect(paths.search).toBeGreaterThan(0);
  expect(changes).toBeGreaterThan(0);
  console.log(
    JSON.stringify({
      scores,
      paths,
      changes,
      changedByPath,
      decisionCount,
      p95: times[Math.floor(times.length * 0.95)],
      max: times.at(-1),
    }),
  );
}, 60000);
