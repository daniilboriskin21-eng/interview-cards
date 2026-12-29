import { describe, expect, it, beforeEach } from "vitest";
import { loadData, saveData } from "./storage";
import type { AppData } from "./storage";

beforeEach(() => {
  localStorage.clear();
});

describe("storage", () => {
  it("пустой localStorage", () => {
    expect(loadData()).toEqual({ decks: [], cards: [] });
  });

  it("saveData + loadData", () => {
    const appData: AppData = {
      decks: [
        {
          id: "1",
          title: "deck1",
          description: "d1",
          createdAt: "2026-01-01T12:00:00.000Z",
        },
      ],
      cards: [
        {
          id: "1",
          deckId: "1",
          question: "q1",
          answer: "a1",
          tags: ["js"],
          box: 1,
          nextReviewAt: "2026-01-10T12:00:00.000Z",
          createdAt: "2026-01-01T12:00:00.000Z",
        },
      ],
    };

    saveData(appData);
    expect(loadData()).toEqual(appData);
  });

  it("битый JSON", () => {
    localStorage.setItem("interview-cards:data", "{broken}");

    expect(loadData()).toEqual({ decks: [], cards: [] });
  });

  it("валидный JSON неверной формы", () => {
    localStorage.setItem(
      "interview-cards:data",
      JSON.stringify({
        decks: "oops",
        cards: 123,
      }),
    );

    expect(loadData()).toEqual({ decks: [], cards: [] });
  });
});
