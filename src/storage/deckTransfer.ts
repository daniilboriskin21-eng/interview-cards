import type { Deck, Card } from "../types/cards";

interface ExportedDeck {
  title: string;
  description: string;
  cards: ExportedCard[];
}

interface ExportedCard {
  question: string;
  answer: string;
  tags: string[];
}

export function exportDeckToJson(deck: Deck, cards: Card[]): void {
  const exportDeck: ExportedDeck = {
    title: deck.title,
    description: deck.description,
    cards: cards.map((card) => {
      return { question: card.question, answer: card.answer, tags: card.tags };
    }),
  };

  const json = JSON.stringify(exportDeck, null, 2);

  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${exportDeck.title}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportedDeck(rawJson: string): ExportedDeck | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("title" in parsed) ||
      !("cards" in parsed)
    )
      return null;
    if (typeof parsed.title !== "string") return null;
    if (parsed.title.trim() === "") return null;

    const title = parsed.title.trim();
    const description =
      "description" in parsed && typeof parsed.description === "string"
        ? parsed.description.trim()
        : "";

    if (!Array.isArray(parsed.cards)) return null;
    const cards: ExportedCard[] = [];
    for (const item of parsed.cards) {
      if (
        typeof item !== "object" ||
        item === null ||
        !("question" in item) ||
        !("answer" in item)
      )
        return null;
      if (typeof item.question !== "string" || typeof item.answer !== "string")
        return null;
      const question = item.question.trim();
      const answer = item.answer.trim();
      if (question === "" || answer === "") return null;

      let tags: string[];
      if (!("tags" in item) || typeof item.tags === "undefined") tags = [];
      else if (
        !(
          Array.isArray(item.tags) &&
          item.tags.every((tag: unknown) => typeof tag === "string")
        )
      )
        return null;
      else
        tags = Array.from(
          new Set(
            item.tags
              .map((tag: string) => tag.trim())
              .filter((tag: string) => tag),
          ),
        );

      cards.push({
        question,
        answer,
        tags,
      });
    }
    return { title, description, cards };
  } catch {
    return null;
  }
}
