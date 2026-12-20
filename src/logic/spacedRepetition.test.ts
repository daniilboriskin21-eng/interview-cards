import { describe, expect, it } from "vitest";
import { isCardDue, reviewCard } from "./spacedRepetition";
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

describe("reviewCard", () => {
  it("при оценке again сбрасывает карточке в коробку 1 и ставит +1 день", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ box: 3 });

    const updated = reviewCard(card, "again", now);

    expect(updated.box).toBe(1);
    expect(updated.nextReviewAt).toBe("2026-01-11T12:00:00.000Z");
  });

  it("при оценке hard коробка 2 не меняется и ставит +3 дня", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ box: 2 });

    const updated = reviewCard(card, "hard", now);

    expect(updated.box).toBe(2);
    expect(updated.nextReviewAt).toBe("2026-01-13T12:00:00.000Z");
  });

  it("при оценке easy карточка переносится из коробки 2 в коробку 3 и ставит +7 дней", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ box: 2 });

    const updated = reviewCard(card, "easy", now);

    expect(updated.box).toBe(3);
    expect(updated.nextReviewAt).toBe("2026-01-17T12:00:00.000Z");
  });

  it("Пограничный случай: при оценке easy и коробке 5 коробка не меняется и ставит +30 дней", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ box: 5 });

    const updated = reviewCard(card, "easy", now);

    expect(updated.box).toBe(5);
    expect(updated.nextReviewAt).toBe("2026-02-09T12:00:00.000Z");
  });

  it("Имутабельность: исходная карточка не меняется", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard();

    const updated = reviewCard(card, "easy", now);

    expect(updated).not.toBe(card);
    expect(card.box).toBe(1);
  });
});

describe("isCardDue", () => {
  it("дата в прошлом: карточка просрочена", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ nextReviewAt: "2026-01-09T12:00:00.000Z" });

    expect(isCardDue(card, now)).toBe(true);
  });

  it("дата равна текущей: карточка просрочена", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ nextReviewAt: "2026-01-10T12:00:00.000Z" });

    expect(isCardDue(card, now)).toBe(true);
  });

  it("дата в будущем: карточка не просрочена", () => {
    const now = new Date("2026-01-10T12:00:00.000Z");
    const card = makeCard({ nextReviewAt: "2026-01-11T12:00:00.000Z" });

    expect(isCardDue(card, now)).toBe(false);
  });
});
