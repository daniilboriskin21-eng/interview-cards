import { describe, expect, it } from "vitest";
import { getDeckStats } from "./stats";
import type { Card } from "../types/cards";

function makeCard(overrides: Partial<Card> = {}): Card {
  return {
    id: "card-1",
    deckId: "deck-1",
    question: "Что такое замыкание?",
    answer: "Функция вместе с её лексическим окружением.",
    tags: ["js"],
    box: 1,
    nextReviewAt: "2026-01-10T12:00:00.000Z",
    createdAt: "2026-01-01T12:00:00.000Z",
    ...overrides,
  };
}

describe("getDeckStats", () => {
  it("пустой список карточек", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const cards: Card[] = [];

    const stats = getDeckStats(cards, now);

    expect(stats).toEqual({ total: 0, due: 0, mastered: 0 });
  });

  it("смешанный набор из трех карточек", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const cards = [
      makeCard({ box: 1, nextReviewAt: "2026-01-09T12:00:00.000Z" }),
      makeCard({ box: 4, nextReviewAt: "2026-01-15T12:00:00.000Z" }),
      makeCard({ box: 5, nextReviewAt: "2026-01-10T12:00:00.000Z" }),
    ];

    const stats = getDeckStats(cards, now);

    expect(stats).toEqual({ total: 3, due: 2, mastered: 2 });
  });

  it("граница mastered", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");

    expect(getDeckStats([makeCard({ box: 3 })], now).mastered).toBe(0);
    expect(getDeckStats([makeCard({ box: 4 })], now).mastered).toBe(1);
  });
});
