import {
  availableCards,
  valid,
  reconcileCopies,
  type Card,
} from "../../packages/cards";
export type Saved = { name: string; cards: Card[] };
export const storageKey = "game-gwent.decks";
type Store = Pick<Storage, "getItem" | "setItem">;
export const backupKey = storageKey + ".before-9.9";
const previous: Record<string, number> = {
  kiri: 2,
  st_havekar_healer: 1,
  sk_war_longship: 2,
  horn: 1,
  decoy: 1,
  scorch: 1,
  frost: 1,
  fog: 1,
  rain: 1,
  clear: 1,
  mira: 3,
  sora: 3,
  nyra: 3,
  luma: 2,
  eira: 2,
  yuna: 2,
  rhea: 3,
  asha: 3,
  tala: 2,
  fia: 2,
  zuri: 2,
  vera: 2,
  lyra: 2,
  juno: 2,
};
function migrate(cards: Card[]) {
  if (cards.some((c) => !c)) return cards;
  const counts = new Map<string, number>();
  for (const c of cards) {
    const n = (counts.get(c.id) ?? 0) + 1;
    if (n > (previous[c.id] ?? c.limit)) return cards;
    counts.set(c.id, n);
  }
  return reconcileCopies(cards);
}
export function loadDecks(store?: Store) {
  const decks: Saved[] = [];
  let warning = "";
  try {
    const raw = (store ?? localStorage).getItem(storageKey);
    if (raw === null) return { decks, warning };
    const data = JSON.parse(raw);
    if (![1, 2].includes(data?.version) || !Array.isArray(data.decks))
      throw Error();
    const catalogue = new Map(availableCards().map((c) => [c.id, c]));
    for (const entry of data.decks) {
      const name = typeof entry?.name === "string" ? entry.name.trim() : "";
      const original: Card[] | null = Array.isArray(entry?.ids)
        ? entry.ids.map((id: string) => catalogue.get(id))
        : null;
      const cards =
        original && data.version === 1 ? migrate(original) : original;
      if (
        !name ||
        name.length > 48 ||
        decks.some((d) => d.name === name) ||
        !valid(cards)
      ) {
        warning += " Skipped invalid deck: " + (name || "unnamed") + ".";
        continue;
      }
      if (cards !== original && original) {
        const swaps = cards.flatMap((c, i) =>
          c.id === original[i].id ? [] : [original[i].name + " -> " + c.name],
        );
        warning +=
          " Adjusted excess copies in " +
          name +
          ". Review in Deck builder. " +
          swaps.join(", ") +
          ". ";
      }
      decks.push({ name, cards });
    }
  } catch {
    warning = "Saved decks unavailable or outdated. Starters are available.";
  }
  return { decks, warning };
}
export function saveDecks(decks: Saved[], store?: Store) {
  const data = decks.map(({ name, cards }) => {
    if (!valid(cards)) throw Error("Invalid deck");
    return { name, ids: cards.map((c) => c.id) };
  });
  const target = store ?? localStorage;
  const old = target.getItem(storageKey);
  if (old && target.getItem(backupKey) === null) {
    let legacy = false;
    try {
      legacy = JSON.parse(old)?.version === 1;
    } catch {
      /* Invalid JSON cannot be migrated. */
    }
    if (legacy) target.setItem(backupKey, old);
  }
  target.setItem(storageKey, JSON.stringify({ version: 2, decks: data }));
}
