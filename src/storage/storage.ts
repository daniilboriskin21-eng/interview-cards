import type { Deck, Card } from "../types/cards";

const STORAGE_KEY = "interview-cards:data";

export interface AppData {
  decks: Deck[];
  cards: Card[];
}

function emptyData(): AppData {
  return {
    decks: [],
    cards: [],
  };
}

export function loadData(): AppData {
  const data = localStorage.getItem(STORAGE_KEY);

  if (data === null) {
    return emptyData();
  }

  try {
    const parsedData: unknown = JSON.parse(data);
    if (
      typeof parsedData === "object" &&
      parsedData !== null &&
      "decks" in parsedData &&
      "cards" in parsedData &&
      Array.isArray(parsedData.decks) &&
      Array.isArray(parsedData.cards)
    ) {
      return {
        decks: parsedData.decks,
        cards: parsedData.cards,
      };
    }
    return emptyData();
  } catch {
    return emptyData();
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
