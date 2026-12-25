import type { Card } from "../types/cards";
import { isCardDue } from "./spacedRepetition";

export interface DeckStats {
  total: number;
  due: number;
  mastered: number;
}

export function getDeckStats(cards: Card[], now: Date = new Date()): DeckStats {
  return {
    total: cards.length,
    due: cards.filter((card) => isCardDue(card, now)).length,
    mastered: cards.filter((card) => card.box >= 4).length,
  };
}
