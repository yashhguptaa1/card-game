import React, { useState } from "react";
import {
  catalogue,
  capabilityMatrix,
  unsupported,
  matches,
  type Entry,
} from "../../packages/cards/catalogue";
import { CardArtwork } from "./CardArtwork";
import "./catalogue.css";
const filters = {
  Faction: (c: Entry) => [c.faction],
  Category: (c: Entry) => [c.category],
  Row: (c: Entry) => [c.row],
  Ability: (c: Entry) => c.abilities,
  Expansion: (c: Entry) => [c.expansion],
  Status: (c: Entry) => [
    ...(c.legacyId ? ["Playable"] : []),
    c.hero ? "Hero" : "Non-Hero",
    c.collectible ? "Collectible" : "Token",
    ...(c.abilities.some((a) => unsupported.has(a))
      ? ["Unsupported ability"]
      : []),
  ],
};
const options = Object.entries(filters).map(([name, values]) => ({
  name,
  values,
  choices: [...new Set(catalogue.flatMap(values))].sort(),
}));
export default function Catalogue({ back }: { back: () => void }) {
  const [query, search] = useState("");
  const [selected, set] = useState<Record<string, string>>({});
  const cards = catalogue.filter(
    (c) =>
      matches(c, query) &&
      options.every(
        (o) => !selected[o.name] || o.values(c).includes(selected[o.name]),
      ),
  );
  return (
    <main className="workshop library">
      <header>
        <b>Catalogue</b>
        <button onClick={back}>Match setup</button>
      </header>
      <h1>Card collection</h1>
      <p>
        Browse reference data. Only linked cards and leaders are available in
        matches.
      </p>
      <label>
        Search catalogue
        <input
          type="search"
          placeholder="Name, ability, group or ID"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="filters">
        {options.map(({ name, choices }) => (
          <label key={name}>
            {name}
            <select
              aria-label={name}
              value={selected[name] ?? ""}
              onChange={(e) => set({ ...selected, [name]: e.target.value })}
            >
              <option value="">All</option>
              {choices.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <details>
        <summary>Ability coverage</summary>
        <p>
          Linked entries per ability. Combined abilities can still be
          unavailable.
        </p>
        {capabilityMatrix.map((a) => (
          <div className="coverage" key={a.ability}>
            {a.ability}
            <small>
              {a.status} {a.linked}/{a.total}
            </small>
          </div>
        ))}
      </details>
      <div className="library-bar">
        <b role="status">
          {cards.length} of {catalogue.length} entries
        </b>
        <button
          onClick={() => {
            search("");
            set({});
          }}
        >
          Reset filters
        </button>
      </div>
      {!cards.length && <p>No matching cards</p>}
      {cards.map((c) => (
        <details key={c.referenceId} className="record">
          <summary>
            {c.legacyId || !c.collectible ? (
              <CardArtwork
                card={{ referenceId: c.referenceId, faction: c.faction }}
              />
            ) : (
              <i aria-hidden>{c.hero ? "\u2605" : c.category[0]}</i>
            )}
            <span>
              <b>{c.name}</b>
              <small>
                {c.faction} / {c.category} / {c.strength} pts
              </small>
              <small>{c.abilities.join(" + ")}</small>
            </span>
            <em>
              {c.legacyId
                ? "Playable"
                : c.collectible
                  ? "Reference only"
                  : c.referenceId.includes("transformed")
                    ? "Transformation only"
                    : "Summon only"}
            </em>
          </summary>
          <p>
            {c.row} / {c.expansion} / {c.copies} collectible copies
          </p>
          <p>{c.rule}</p>
          {c.group && <p>Group or link: {c.group}</p>}
          {c.abilities.some((a) => unsupported.has(a)) && (
            <p>Unsupported ability in this build</p>
          )}
          <code>
            {c.referenceId}
            {c.legacyId ? " / " + c.legacyId : ""}
          </code>
        </details>
      ))}
    </main>
  );
}
