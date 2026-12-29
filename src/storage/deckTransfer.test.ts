import { describe, expect, it } from "vitest";
import { parseImportedDeck } from "./deckTransfer";

describe("parseImportedDeck", () => {
  it("валидный JSON с лишними пробелами", () => {
    const raw = JSON.stringify({
      title: "  JavaScript  ",
      description: "  Базовые вопросы  ",
      cards: [
        {
          question: "  Что такое замыкание?  ",
          answer: "  Функция и её окружение.  ",
          tags: ["js", "closures"],
        },
      ],
    });

    expect(parseImportedDeck(raw)).toEqual({
      title: "JavaScript",
      description: "Базовые вопросы",
      cards: [
        {
          question: "Что такое замыкание?",
          answer: "Функция и её окружение.",
          tags: ["js", "closures"],
        },
      ],
    });
  });

  it("необязательные поля", () => {
    const raw = JSON.stringify({
      title: "JavaScript",
      cards: [
        {
          question: "Что такое замыкание?",
          answer: "Функция и её окружение.",
        },
      ],
    });

    expect(parseImportedDeck(raw)).toEqual({
      title: "JavaScript",
      description: "",
      cards: [
        {
          question: "Что такое замыкание?",
          answer: "Функция и её окружение.",
          tags: [],
        },
      ],
    });
  });

  it("очистка тегов", () => {
    const raw = JSON.stringify({
      title: "JavaScript",
      description: "Базовые вопросы",
      cards: [
        {
          question: "Что такое замыкание?",
          answer: "Функция и её окружение.",
          tags: [" js ", "", "  ", "js", "closures"],
        },
      ],
    });

    expect(parseImportedDeck(raw)).toEqual({
      title: "JavaScript",
      description: "Базовые вопросы",
      cards: [
        {
          question: "Что такое замыкание?",
          answer: "Функция и её окружение.",
          tags: ["js", "closures"],
        },
      ],
    });
  });

  it("битый JSON", () => {
    expect(parseImportedDeck("{broken")).toBeNull();
  });

  it("кривая карточка из-за пустого вопроса", () => {
    const raw = JSON.stringify({
      title: "JavaScript",
      description: "Базовые вопросы",
      cards: [
        {
          question: "  ",
          answer: "  Функция и её окружение.  ",
          tags: ["js", "closures"],
        },
      ],
    });

    expect(parseImportedDeck(raw)).toBeNull();
  });

  it("кривая карточка из-за некорректных тегов", () => {
    const raw = JSON.stringify({
      title: "JavaScript",
      description: "Базовые вопросы",
      cards: [
        {
          question: "Что такое замыкание?",
          answer: "  Функция и её окружение.  ",
          tags: [123],
        },
      ],
    });

    expect(parseImportedDeck(raw)).toBeNull();
  });

  it("кривая колода из-за пустого заголовка", () => {
    const raw = JSON.stringify({
      title: "  ",
      description: "Базовые вопросы",
      cards: [
        {
          question: " Что такое замыкание? ",
          answer: "  Функция и её окружение.  ",
          tags: ["js", "closures"],
        },
      ],
    });

    expect(parseImportedDeck(raw)).toBeNull();
  });

  it("кривая колода из-за отсутствия массива карточек", () => {
    const raw = JSON.stringify({
      title: " JavaScript  ",
      description: "Базовые вопросы",
      cards: "не массив",
    });

    expect(parseImportedDeck(raw)).toBeNull();
  });
});
