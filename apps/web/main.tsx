import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  start,
  confirmOpening,
  act,
  total,
  strength,
  type Action,
  type Side,
} from "../../packages/game-engine";
import { choose, mulligan } from "../../packages/bot";
import { factions, rows, type Card } from "../../packages/cards";
import "./style.css";

function fresh() {
  return start(crypto.getRandomValues(new Uint32Array(1))[0], Date.now());
}
const icons = { Melee: "⚔", Ranged: "➶", Siege: "♜" };
function Unit({ card }: { card: Card }) {
  return (
    <>
      <strong>{card.power}</strong>
      <span aria-hidden>{icons[card.eligibleRows[0]]}</span>
      {card.hero ? "★ " : ""}
      {card.name}
      <small>{card.eligibleRows.join(" / ")}</small>
    </>
  );
}
function App() {
  const [m, set] = useState(fresh);
  const [preview, inspect] = useState<{
    card: Card;
    effective?: number;
    index?: number;
  } | null>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (preview) dialog.current?.showModal();
  }, [preview]);
  const [now, tick] = useState(Date.now);
  const [you, cpu] = m.players;
  const { turn, active, deadline, result, history } = m;
  const live = result === null;
  const [selected, select] = useState<number[]>([]);
  const ready = m.phase === "playing" && active === 0;
  function confirm() {
    const time = Date.now();
    const human = confirmOpening(m, 0, selected, m.seed, time);
    const game = confirmOpening(
      human,
      1,
      mulligan(cpu.hand, cpu.pile.length),
      m.seed,
      time,
    );
    set((prev) => (prev === m ? game : prev));
    tick(time);
    select([]);
  }
  function send(a: Action) {
    const time = Date.now();
    tick(time);
    set((prev) => (prev === m ? act(prev, a, time).state : prev));
  }
  useEffect(() => {
    if (deadline === null) return;
    const timer = setInterval(() => {
      tick(Date.now());
      if (Date.now() >= deadline) send({ side: active, turn, kind: "timeout" });
    }, 200);
    const bot =
      active === 1
        ? setTimeout(
            () =>
              send(
                choose(
                  1,
                  turn,
                  cpu.hand,
                  total(cpu.board) - total(you.board),
                  you.passed,
                  cpu.board,
                ),
              ),
            700,
          )
        : undefined;
    return () => {
      clearInterval(timer);
      clearTimeout(bot);
    };
  }, [m]);
  function field(side: Side) {
    const p = m.players[side];
    return (
      <section className={side ? "ember" : "aurora"}>
        <div className="player">
          <b>
            {factions[side]} · {side ? "CPU" : "You"}
          </b>
          <span>
            {"◆".repeat(p.wins)}
            {"◇".repeat(2 - p.wins)}
          </span>
          <small>
            {live && p.passed ? "Passed" : p.hand.length + " cards"}
          </small>
          <small>
            Deck {p.pile.length} · Discard {p.discard.length}
          </small>
          <strong>{total(p.board)}</strong>
        </div>
        {(side ? [...rows].reverse() : rows).map((row) => {
          const cards = p.board.filter((c) => c.row === row);
          return (
            <div className="lane" key={row}>
              <label>
                {row}
                <b aria-live="polite">{total(cards)}</b>
              </label>
              <div className="strip">
                {cards.map((card, i) => (
                  <button
                    className={card.hero ? "tile hero" : "tile"}
                    key={i}
                    onClick={() =>
                      inspect({ card, effective: strength(cards, i) })
                    }
                  >
                    {card.hero ? "★ " : ""}
                    {card.name} <b>{strength(cards, i)}</b>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    );
  }
  return (
    <main>
      <header>
        <b>✦ GAME GWENT</b>
        <button
          onClick={() => {
            tick(Date.now());
            select([]);
            set(fresh());
          }}
        >
          Restart
        </button>
      </header>
      {m.phase === "mulligan" ? (
        <section className="aurora opening">
          <h1>Opening hand</h1>
          <p>Replace up to two cards before round 1.</p>
          <div className="deal">
            {you.hand.map((card, i) => {
              const marked = selected.includes(i);
              return (
                <div key={i}>
                  <button
                    className="card"
                    aria-label={"Inspect " + card.name}
                    onClick={() =>
                      inspect({ card })
                    }
                  >
                    <Unit card={card} />
                  </button>
                  <button
                    aria-pressed={marked}
                    disabled={!marked && selected.length === 2}
                    onClick={() =>
                      select(
                        marked
                          ? selected.filter((n) => n !== i)
                          : [...selected, i],
                      )
                    }
                  >
                    {marked ? "Undo" : "Replace"}
                  </button>
                </div>
              );
            })}
          </div>
          <p>
            <span role="status">
              {2 - selected.length} replacements remaining
            </span>
            <button onClick={confirm}>Confirm</button>
          </p>
        </section>
      ) : (
        <>
          <div className="round">
            Round {history.length + Number(live)}{" "}
            <small>
              {history.map(([a, b], i) => (
                <span key={i}>
                  {" "}
                  R{i + 1} · You {a}–{b} CPU{" "}
                </span>
              ))}
            </small>
          </div>
          {field(1)}
          <aside>
            {live ? (
              <>
                <b aria-live="polite">
                  {ready
                    ? "Your turn"
                    : you.passed
                      ? "You passed · CPU turn"
                      : "CPU turn"}
                </b>
                <time role="timer" aria-label="Turn time remaining">
                  {Math.max(0, Math.ceil((deadline! - now) / 1000))}s
                </time>
                <button
                  disabled={!ready}
                  onClick={() => send({ side: 0, turn, kind: "pass" })}
                >
                  Pass
                </button>
              </>
            ) : (
              <h2 role="status">
                {result === "draw"
                  ? "Draw"
                  : result === 0
                    ? "You win"
                    : "CPU wins"}{" "}
                · {you.wins}–{cpu.wins}
              </h2>
            )}
          </aside>
          {field(0)}
          {live && (
            <footer className="aurora">
              <p>
                Your hand · Tap to inspect{" "}
                <small>{you.pile.length} in deck</small>
              </p>
              <div className="strip">
                {you.hand.map((card, index) => (
                  <button
                    className="card"
                    key={index}
                    onClick={() => inspect({ card, index })}
                  >
                    <Unit card={card} />
                  </button>
                ))}
              </div>
            </footer>
          )}
        </>
      )}
      {preview && (
        <dialog
          ref={dialog}
          className="aurora"
          aria-label="Card details"
          onClose={() => inspect(null)}
        >
          <h2 className={preview.card.hero ? "hero" : ""}>
            {preview.card.hero ? "★ Hero · " : ""}
            {preview.card.name}
          </h2>
          {preview.effective !== undefined && (
            <p>Effective strength {preview.effective}</p>
          )}
          <div className="crest" aria-hidden>
            {icons[preview.card.eligibleRows[0]]}
          </div>
          <p>
            Printed strength {preview.card.power} ·{" "}
            {preview.card.eligibleRows.join(" / ")}
          </p>
          <p>
            {preview.card.hero
              ? "Immune to ordinary effects. Keeps printed strength."
              : preview.card.abilities
                  .map(
                    (a) =>
                      ({
                        Agile: "Agile · Choose one of the listed rows.",
                        "Tight Bond":
                          "Tight Bond · Multiply strength by matching units in this row.",
                        "Morale Boost":
                          "Morale Boost · Other non-Hero units in this row gain 1.",
                      })[a],
                  )
                  .join(" ") || "Standard unit. Adds its strength to its row."}
          </p>
          {preview.index !== undefined &&
            preview.card.id === you.hand[preview.index]?.id &&
            preview.card.eligibleRows.map((row) => (
              <button
                key={row}
                disabled={!ready}
                onClick={() => {
                  send({
                    side: 0,
                    turn,
                    kind: "play",
                    index: preview.index!,
                    row,
                  });
                  dialog.current?.close();
                }}
              >
                Play to {row}
              </button>
            ))}
          <button onClick={() => dialog.current?.close()}>Close</button>
        </dialog>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
