import { CardArtwork } from "./CardArtwork";
import React, { useState } from "react";
import {
  availableCards,
  starterDeck,
  deckErrors,
  factionOf,
  factions,
  rows,
  rowName,
  valid,
  type Card,
} from "../../packages/cards";
import { chooseLeader, levels, type Level } from "../../packages/bot";
import {
  leaderFor,
  leaders,
  type LeaderId,
  type Leader,
} from "../../packages/game-engine";
import { loadDecks, saveDecks, type Saved } from "./storage";
const Library = React.lazy(() => import("./Catalogue"));
const starters = factions.map((f) => ({
  name: f + " starter",
  cards: starterDeck(f),
}));
const catalogue = availableCards();
const tags = (card: Card): string[] =>
  card.special
    ? [card.special]
    : card.hero
      ? ["Hero", ...card.abilities]
      : card.abilities.length
        ? card.abilities
        : ["Standard"];
const filters = {
  Faction: [...factions, "Neutral"],
  Rarity: ["common", "rare", "epic", "legendary"],
  Row: [...rows, "Special"],
  Ability: [...new Set(catalogue.flatMap(tags))],
};
type Filter = keyof typeof filters;
export function Setup({
  play,
}: {
  play: (
    decks: [Card[], Card[]],
    difficulty: Level,
    ids: [LeaderId, LeaderId],
  ) => void;
}) {
  const [difficulty, setDifficulty] = useState<Level>("Normal");
  const [library, setLibrary] = useState(() => loadDecks());
  const [browsing, browse] = useState(false);
  const [editing, edit] = useState(false);
  const [picks, pick] = useState([0, 1]);
  const [chosen, choose] = useState<(LeaderId | "" | undefined)[]>([
    undefined,
    undefined,
  ]);
  const [detail, showLeader] = useState<Leader | null>(null);
  const all = [...starters, ...library.decks];
  const [source, setSource] = useState(0);
  const [cards, setCards] = useState(starters[0].cards);
  const [name, rename] = useState("");
  const [message, tell] = useState("");
  const [query, search] = useState("");
  const [filter, apply] = useState({
    Faction: "",
    Rarity: "",
    Row: "",
    Ability: "",
  });
  const [only, inDeck] = useState(false);
  const [preview, inspect] = useState<Card | null>(null);
  const errors = deckErrors(cards);
  const units = cards.filter((c) => c.type === "unit").length;
  const custom = source >= starters.length;
  function load(index: number) {
    setSource(index);
    setCards(all[index].cards);
    rename(index < starters.length ? "" : all[index].name);
    tell("");
    search("");
    apply({ Faction: "", Rarity: "", Row: "", Ability: "" });
    inDeck(false);
  }
  function persist(decks: Saved[], status: string) {
    try {
      saveDecks(decks);
      setLibrary({ decks, warning: "" });
      tell(status);
      return true;
    } catch {
      tell("Could not save. Check browser storage.");
      return false;
    }
  }
  function save(copy: boolean) {
    const title = name.trim();
    const at =
      copy || !custom ? library.decks.length : source - starters.length;
    if (
      !title ||
      all.some(
        (d, i) =>
          i !== at + starters.length &&
          d.name.toLowerCase() === title.toLowerCase(),
      )
    ) {
      tell("Enter a unique deck name.");
      return;
    }
    const decks = library.decks.slice();
    decks[at] = { name: title, cards };
    if (persist(decks, "Saved " + title)) {
      setSource(at + starters.length);
      rename(title);
    }
  }
  function remove() {
    if (!custom || !window.confirm("Delete " + all[source].name + "?")) return;
    if (
      persist(
        library.decks.filter((_, i) => i + starters.length !== source),
        "Deleted",
      )
    ) {
      pick([0, 1]);
      load(0);
      tell("Deck deleted.");
    }
  }
  const selected = picks.map((index, i) => {
    const f = factionOf(all[index].cards);
    return (
      leaders.find((l) => l.faction === f && l.id === chosen[i]) ?? leaderFor(f)
    );
  });
  const options = all.map((d, i) => (
    <option key={i} value={i}>
      {d.name} · {factionOf(d.cards)}
    </option>
  ));
  if (browsing)
    return (
      <React.Suspense fallback={<p>Loading catalogue...</p>}>
        <Library back={() => browse(false)} />
      </React.Suspense>
    );
  if (!editing)
    return (
      <main className="workshop">
        <header>
          <b>✦ GAME GWENT</b>
          <button onClick={() => edit(true)}>Deck builder</button>
        </header>
        <h1>Match setup</h1>
        <button onClick={() => browse(true)}>Browse catalogue</button>
        {library.warning && <p role="alert">{library.warning}</p>}
        {picks.map((id, i) => {
          const faction = factionOf(all[id].cards),
            leader = selected[i],
            who = i ? "CPU" : "Your";
          return (
            <section
              className={faction === "Northern Realms" ? "aurora" : "ember"}
              key={i}
            >
              <button
                className="leader-art"
                aria-label={"Inspect " + leader.name}
                onClick={() => showLeader(leader)}
              >
                <CardArtwork card={leader} />
              </button>
              <label>
                {who} deck
                <select
                  value={id}
                  onChange={(e) => {
                    pick(
                      picks.map((v, n) =>
                        i === n ? Number(e.target.value) : v,
                      ),
                    );
                    choose(chosen.map((v, n) => (n === i ? undefined : v)));
                  }}
                >
                  {options}
                </select>
              </label>
              <label>
                {who} leader
                <select
                  value={chosen[i] === "" ? "" : leader.id}
                  onChange={(e) =>
                    choose(
                      chosen.map((v, n) =>
                        n === i ? (e.target.value as LeaderId | "") : v,
                      ),
                    )
                  }
                >
                  <option value="">Choose leader</option>
                  {leaders
                    .filter((l) => l.faction === faction)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                </select>
              </label>
              {i === 1 && (
                <button
                  className="auto-leader"
                  onClick={() =>
                    choose([chosen[0], chooseLeader(all[id].cards)])
                  }
                >
                  Auto-pick CPU leader
                </button>
              )}
              <p>
                {leader.passive ? "Passive / " : "Once per match / "}
                {leader.ability}
              </p>
              <small>
                {faction} · {leader.bonus}
              </small>
            </section>
          );
        })}
        <label>
          CPU difficulty
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Level)}
          >
            {levels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
        <button
          className="primary"
          disabled={
            chosen.includes("") || !picks.every((i) => valid(all[i].cards))
          }
          onClick={() =>
            play([all[picks[0]].cards, all[picks[1]].cards], difficulty, [
              selected[0].id,
              selected[1].id,
            ])
          }
        >
          Deal cards
        </button>
        {detail && (
          <dialog
            aria-label="Leader preview"
            ref={(el) => {
              if (el && !el.open) el.showModal();
            }}
            onClose={() => showLeader(null)}
          >
            <h2>{detail.name}</h2>
            <CardArtwork card={detail} />
            <p>
              {detail.faction} / {detail.passive ? "Passive" : "Once per match"}
            </p>
            <p>{detail.ability}</p>
            <button onClick={() => showLeader(null)}>Close</button>
          </dialog>
        )}
      </main>
    );
  const visible = catalogue.filter(
    (c) =>
      c.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!filter.Faction || filter.Faction === c.faction) &&
      (!filter.Rarity || filter.Rarity === c.rarity) &&
      (!filter.Row ||
        (c.type === "special"
          ? filter.Row === "Special"
          : c.eligibleRows.some((r) => r === filter.Row))) &&
      (!filter.Ability || tags(c).includes(filter.Ability)) &&
      (!only || cards.some((x) => x.id === c.id)),
  );
  return (
    <main className="workshop">
      <header>
        <b>Deck builder</b>
        <button onClick={() => edit(false)}>Match setup</button>
      </header>
      <label>
        Load deck
        <select value={source} onChange={(e) => load(Number(e.target.value))}>
          {options}
        </select>
      </label>
      <label>
        Deck name
        <input
          value={name}
          maxLength={48}
          placeholder="Name your deck"
          onChange={(e) => {
            rename(e.target.value);
            tell("");
          }}
        />
      </label>
      <div className="tools">
        <button disabled={!valid(cards)} onClick={() => save(false)}>
          {custom ? "Save changes" : "Save deck"}
        </button>
        {custom && (
          <>
            <button disabled={!valid(cards)} onClick={() => save(true)}>
              Save copy
            </button>
            <button onClick={remove}>Delete</button>
          </>
        )}
        <button
          onClick={() => {
            setCards([]);
            tell("");
          }}
        >
          Clear cards
        </button>
      </div>
      <div role="status">{message || library.warning}</div>
      <label>
        Search
        <input
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="filters">
        {(Object.keys(filters) as Filter[]).map((key) => (
          <label key={key}>
            {key}
            <select
              value={filter[key]}
              onChange={(e) => apply({ ...filter, [key]: e.target.value })}
            >
              <option value="">All</option>
              {filters[key].map((x) => (
                <option key={x} value={x}>
                  {x === "Melee" ? "Close Combat" : x}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="counts">
        <button onClick={() => inDeck(!only)}>
          {only ? "All cards" : "In deck"}
        </button>
        <b>
          {units} units · {cards.length - units} specials
        </b>
        <div aria-live="polite">{errors.join(" ") || "Legal deck"}</div>
      </div>
      {!visible.length && <p>No matching cards</p>}
      {visible.map((card) => {
        const count = cards.filter((c) => c.id === card.id).length;
        return (
          <article key={card.id}>
            <button className="entry" onClick={() => inspect(card)}>
              <CardArtwork card={card} />
              {card.name} · {card.special ? "✦" : card.power}
              <small>
                {card.faction} · {card.rarity} · {tags(card).join(" ")}
              </small>
            </button>
            <button
              aria-label={"Remove " + card.name}
              disabled={!count}
              onClick={() => {
                setCards(
                  cards.filter(
                    (_, i) => i !== cards.findIndex((c) => c.id === card.id),
                  ),
                );
                tell("");
              }}
            >
              −
            </button>
            <span>
              {count}/{card.limit}
            </span>
            <button
              aria-label={"Add " + card.name}
              disabled={count >= card.limit}
              onClick={() => {
                setCards([...cards, card]);
                tell("");
              }}
            >
              +
            </button>
          </article>
        );
      })}
      {preview && (
        <dialog
          aria-label="Card preview"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => inspect(null)}
        >
          <h2>{preview.name}</h2>
          <CardArtwork card={preview} />
          <p>
            {preview.faction} · {preview.rarity}
          </p>
          <p>
            {preview.special ||
              "Strength " +
                preview.power +
                " · " +
                preview.eligibleRows.map(rowName).join(" / ")}
          </p>
          <p>
            {tags(preview).join(", ")} · Limit {preview.limit}
          </p>
          <button onClick={() => inspect(null)}>Close</button>
        </dialog>
      )}
    </main>
  );
}
