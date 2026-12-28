import { CardArtwork } from "./CardArtwork";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  start,
  confirmOpening,
  openingChooser,
  leaderFor,
  type LeaderId,
  leaderOptions,
  act,
  total,
  strength,
  choices,
  type Action,
  type Side,
} from "../../packages/game-engine";
import {
  choose,
  mulligan,
  chooseStarter,
  publicField,
  ownView,
  type Level,
} from "../../packages/bot";
import { rowName, weatherNames, rows, type Card } from "../../packages/cards";
import "./style.css";

import { Setup } from "./Setup";
type Decks = [Card[], Card[]];
function fresh(decks: Decks, ids: [LeaderId, LeaderId]) {
  return start(
    crypto.getRandomValues(new Uint32Array(1))[0],
    Date.now(),
    decks,
    ids,
  );
}
const descriptions = {
  Mardroeme:
    "Fill a free friendly row slot. Transform Berserkers here now and as they arrive this round.",
  "Skellige Storm":
    "Both sides use base 1 on Ranged and Siege until cleared. Heroes are immune and King Bran halves strength instead.",
  "Biting Frost": "Close Combat",
  "Impenetrable Fog": "Ranged",
  "Torrential Rain": "Siege",
  "Clear Weather": "Clear weather from both sides.",
  "Commander's Horn": "Double non-Hero strength in one friendly row.",
  Scorch:
    "Remove every non-Hero tied for highest current strength across both sides. No minimum.",
  Decoy: "Return a friendly non-Hero to hand. Leave a zero-strength Decoy.",
};
function Unit({ card }: { card: Card }) {
  return (
    <>
      <CardArtwork
        card={card}
        badge={
          card.special
            ? undefined
            : card.eligibleRows
                .map(
                  (r) =>
                    ({ Melee: "\u2694", Ranged: "\u27b6", Siege: "\u265c" })[r],
                )
                .join("")
        }
      />
      <strong className="power">{card.special ? "✦" : card.power}</strong>
      <b className="face-name">
        {" "}
        {card.hero ? "★ " : ""}
        {card.name}
      </b>
      {card.abilities.length > 0 && <em>{card.abilities.join(" / ")}</em>}
      <small>
        {card.special ? "Special" : card.eligibleRows.map(rowName).join(" / ")}
      </small>
    </>
  );
}
function App() {
  const [difficulty, setDifficulty] = useState<Level>("Normal");
  const [decks, play] = useState<Decks | null>(null);
  const [ids, selectLeaders] = useState<[LeaderId, LeaderId]>([
    "solenne",
    "cinder",
  ]);
  return decks ? (
    <Game
      ids={ids}
      difficulty={difficulty}
      decks={decks}
      exit={() => play(null)}
    />
  ) : (
    <Setup
      play={(decks, level, chosen) => {
        selectLeaders(chosen);
        setDifficulty(level);
        play(decks);
      }}
    />
  );
}
function Game({
  ids,
  decks,
  exit,
  difficulty,
}: {
  difficulty: Level;
  ids: [LeaderId, LeaderId];
  decks: Decks;
  exit: () => void;
}) {
  const [m, set] = useState(() => fresh(decks, ids));
  const [first, setFirst] = useState<Side>(0);
  const chooser = openingChooser(m);
  const leaders = m.players.map((p) => leaderFor(p.faction, p.leader));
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
  const leader = you.leader;
  const leaderDialog = React.useRef<HTMLDialogElement>(null);
  const options = leaderOptions(0, you, cpu);
  const [drop, markDrop] = useState<number[]>([]);
  useEffect(() => {
    leaderDialog.current?.close();
  }, [m]);
  function confirm() {
    if (leader !== leaders[0].id) return;
    const time = Date.now();
    const human = confirmOpening(
      m,
      0,
      selected,
      m.seed,
      time,
      leader,
      chooser === 0 ? first : undefined,
    );
    const game = confirmOpening(
      human,
      1,
      mulligan(cpu.hand, cpu.pile.length, difficulty),
      m.seed,
      time,
      leaders[1].id,
      chooser === 1 ? chooseStarter(1, cpu.hand) : undefined,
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
    if (deadline === null) {
      dialog.current?.close();
      return;
    }
    if (active === 1) dialog.current?.close();
    const timer = setInterval(() => {
      tick(Date.now());
      if (Date.now() >= deadline) dialog.current?.close();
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
                  ownView(cpu),
                  publicField(you, you.hand.length),
                  difficulty,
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
      <section
        className={p.faction === "Northern Realms" ? "aurora" : "ember"}
        data-side={side}
      >
        <div className="player">
          <b>
            {p.faction} · {side ? "CPU" : "You"}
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
          <strong>{total(p.board, p)}</strong>
        </div>
        {(side ? [...rows].reverse() : rows).map((row) => {
          const cards = p.board.filter((c) => c.row === row);
          return (
            <div className="lane" key={row}>
              <label>
                {p.weather.includes(row) && (
                  <small className="weather">
                    {p.storm && row !== "Melee" ? "Storm" : weatherNames[row]}
                  </small>
                )}
                {p.mardroeme?.includes(row) && <small>Mardroeme</small>}
                {p.horns.includes(row) && <small> Horn ×2 </small>}
                {rowName(row)}
                <b aria-live="polite">{total(cards, p)}</b>
              </label>
              <div className="strip">
                {cards.map((card, i) => (
                  <button
                    className={card.hero ? "tile hero" : "tile"}
                    key={i}
                    onClick={() =>
                      inspect({ card, effective: strength(cards, i, p) })
                    }
                  >
                    <CardArtwork card={card} />
                    <span className="tile-name">
                      {card.hero ? "★ " : ""}
                      {card.owner !== undefined ? "Spy · " : ""}
                      {card.name}
                    </span>{" "}
                    <b>{strength(cards, i, p)}</b>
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

            setFirst(0);
            set(fresh(decks, ids));
          }}
        >
          Restart
        </button>
        <button onClick={exit}>Setup</button>
      </header>
      {m.phase === "mulligan" ? (
        <section
          className={
            (you.faction === "Northern Realms" ? "aurora" : "ember") +
            " opening"
          }
        >
          <h1>Opening hand</h1>
          <div className="leaders">
            <b>
              {you.faction} · {leaders[0].name}
            </b>
            <div>
              {leaders[0].ability} {leaders[0].bonus}
            </div>
            <div>
              <b>
                {cpu.faction} · {leaders[1].name} · {difficulty}
              </b>{" "}
              {leaders[1].ability} {leaders[1].bonus}
            </div>
          </div>
          <p>Replace up to two cards before round 1.</p>
          {chooser === 0 && (
            <label className="opener">
              Opening player{" "}
              <select
                value={first}
                onChange={(e) => setFirst(Number(e.target.value) as Side)}
              >
                <option value={0}>You start</option>
                <option value={1}>CPU starts</option>
              </select>
            </label>
          )}
          <div className="deal">
            {you.hand.map((card, i) => {
              const marked = selected.includes(i);
              return (
                <div key={i}>
                  <button
                    className="card"
                    aria-label={"Inspect " + card.name}
                    onClick={() => inspect({ card })}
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
            <button disabled={!leader} onClick={confirm}>
              Confirm
            </button>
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
          <div className="command">
            <button
              disabled={!ready || !options.length}
              onClick={() => {
                markDrop([]);
                leaderDialog.current?.showModal();
              }}
            >
              {leaders[0].name
                .split(":")[0]
                .replace("Emhyr var Emreis", "Emhyr")
                .replace("Francesca Findabair", "Francesca")}{" "}
              ·{" "}
              {you.cancelled
                ? "Cancelled"
                : leaders[0].passive
                  ? "Passive"
                  : you.used
                    ? "Used"
                    : you.passed
                      ? "Passed"
                      : options.length
                        ? "Ready"
                        : "No target"}
            </button>
            <details>
              <summary>
                {leaders[1].name
                  .split(":")[0]
                  .replace("Emhyr var Emreis", "Emhyr")
                  .replace("Francesca Findabair", "Francesca")}{" "}
                ·{" "}
                {cpu.cancelled
                  ? "Cancelled"
                  : leaders[1].passive
                    ? "Passive"
                    : cpu.used
                      ? "Used"
                      : cpu.passed
                        ? "Passed"
                        : "Unused"}
              </summary>
              {leaders.map((l, i) => (
                <div key={i}>
                  <b>{l.name}</b> · {l.ability} {l.bonus}
                </div>
              ))}
            </details>
          </div>
          <dialog
            ref={leaderDialog}
            aria-label={leaders[0].name + " targeting"}
          >
            <b>{leaders[0].name} · Once per match</b>
            <p>{leaders[0].ability}</p>
            {leaders[0].effect.kind === "tutor" && (
              <fieldset>
                <legend>Discard two, then choose a draw</legend>
                {you.hand.map((card, i) => (
                  <button
                    key={i}
                    aria-pressed={drop.includes(i)}
                    disabled={!drop.includes(i) && drop.length === 2}
                    onClick={() =>
                      markDrop(
                        drop.includes(i)
                          ? drop.filter((j) => j !== i)
                          : [...drop, i],
                      )
                    }
                  >
                    {card.name} #{i + 1}
                  </button>
                ))}
              </fieldset>
            )}
            {options.map((option) => (
              <button
                key={option.label}
                disabled={!!option.take && drop.length !== 2}
                onClick={() =>
                  send({
                    kind: "leader",
                    side: 0,
                    turn,
                    leader: you.leader,
                    row: option.row,
                    weatherId: option.weatherId,
                    pick: option.pick,
                    take: option.take,
                    drop: option.take ? drop : undefined,
                  })
                }
              >
                {option.label}
              </button>
            ))}
            <button onClick={() => leaderDialog.current?.close()}>
              Cancel
            </button>
          </dialog>
          {you.inspected && (
            <details open>
              <summary>Scouted cards at activation</summary>
              {you.inspected.join(", ")}
            </details>
          )}
          {m.bonuses.length > 0 && (
            <small role="status">{m.bonuses.join(" · ")}</small>
          )}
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
          <div className="notices" aria-live="polite">
            {m.notices.map((message, i) => (
              <div key={i}>{message}</div>
            ))}
          </div>
          {live && (
            <footer
              className={you.faction === "Northern Realms" ? "aurora" : "ember"}
            >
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
          className={you.faction === "Northern Realms" ? "aurora" : "ember"}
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
          <CardArtwork card={preview.card} />
          <p>
            Printed strength {preview.card.power} ·{" "}
            {preview.card.eligibleRows.map(rowName).join(" / ")}
          </p>
          <p>
            {preview.card.special
              ? descriptions[preview.card.special] +
                (Object.values(weatherNames).includes(preview.card.special)
                  ? " · Both sides use base 1 except Heroes."
                  : "")
              : (preview.card.hero
                  ? "Immune to ordinary effects. Keeps printed strength. "
                  : "") +
                  preview.card.abilities
                    .map(
                      (a) =>
                        ({
                          Mardroeme:
                            "Transform current and arriving friendly Young Berserkers on Ranged.",
                          Berserker:
                            preview.card.id === "sk_berserker"
                              ? "Mardroeme transforms this into a 14-point Vildkaarl with Morale Boost."
                              : "Mardroeme or Ermion transforms this into an 8-point Young Vildkaarl with Tight Bond.",
                          Spy: "Spy · Play on the opposing row. Draw up to two cards. Decoy lets the opposing player take and replay this Spy.",
                          Medic: you.randomMedic
                            ? "Medic / Random revival on both sides."
                            : "Medic · Choose a full revival sequence if available. Each revived unit acts immediately, including another Medic.",
                          "Muster (Shield Maidens)":
                            "Call all Shield Maidens from hand and deck.",
                          "Row Scorch (Close)":
                            "At 10+ opposing Close Combat points, destroy the strongest non-Hero units there.",
                          "Row Scorch (Ranged)":
                            "At 10+ opposing Ranged points, destroy the strongest non-Hero units there.",
                          "Row Scorch (Siege)":
                            "At 10+ opposing Siege points, destroy the strongest non-Hero units there.",
                          "Global Scorch":
                            "Destroy all strongest non-Hero units on both sides, including this unit if tied.",
                          "Commander's Horn":
                            "Double other non-Hero units here. Horn effects do not stack.",
                          "Summon Avenger":
                            "When destroyed or cleared between rounds, summon " +
                            (preview.card.id === "sk_kambi"
                              ? "Hemdall (11)."
                              : "Bovine Defense Force (8)."),
                          Muster:
                            "Muster · Summon matching units from hand and deck once, then shuffle. Discarded copies stay put.",
                          Agile: "Agile · Choose one of the listed rows.",
                          "Tight Bond":
                            "Tight Bond · Multiply strength by matching units in this row.",
                          "Morale Boost":
                            "Morale Boost · Other non-Hero units in this row gain 1.",
                        })[a],
                    )
                    .join(" ") ||
                "Standard unit. Adds its strength to its row."}
          </p>
          {preview.index !== undefined &&
            preview.card.id === you.hand[preview.index]?.id &&
            choices(preview.card, you).map(
              ({ row, target, label, revival }) => (
                <button
                  key={label}
                  disabled={!ready}
                  onClick={() => {
                    send({
                      side: 0,
                      turn,
                      kind: "play",
                      index: preview.index!,
                      target,
                      revival,
                      row,
                    });
                    dialog.current?.close();
                  }}
                >
                  {label}
                </button>
              ),
            )}
          {preview.index !== undefined &&
            !choices(preview.card, you).length && <p>No eligible targets</p>}
          <button onClick={() => dialog.current?.close()}>Close</button>
        </dialog>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
