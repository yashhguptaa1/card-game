import { availableCards, valid, type Card } from "../../packages/cards";
export type Saved = { name: string; cards: Card[] };
export const storageKey = "game-gwent.decks";
type Store = Pick<Storage, "getItem" | "setItem">;
export function loadDecks(store?: Store) {
  const decks: Saved[] = [];
  let warning = "";
  try {
    const raw = (store ?? localStorage).getItem(storageKey);
    if (raw === null) return { decks, warning };
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.decks)) throw Error();
    const catalogue = new Map(availableCards().map((c) => [c.id, c]));
    for (const entry of data.decks) {
      const name = typeof entry?.name === "string" ? entry.name.trim() : "";
      const cards = Array.isArray(entry?.ids)
        ? entry.ids.map((id: string) => catalogue.get(id))
        : null;
      if (
        !name ||
        name.length > 48 ||
        decks.some((d) => d.name === name) ||
        !valid(cards)
      ) {
        warning = "Skipped invalid saved decks.";
        continue;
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
  (store ?? localStorage).setItem(
    storageKey,
    JSON.stringify({ version: 1, decks: data }),
  );
}
