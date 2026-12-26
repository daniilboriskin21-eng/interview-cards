import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { DeckView } from "./DeckView";
import type { Card, Deck } from "../types/cards";
import { isCardDue } from "../logic/spacedRepetition";

const deck: Deck = {
  id: "1",
  title: "TestDeck",
  description: "TestDeck description",
  createdAt: "2026-01-01T12:00:00.000Z",
};
const cards: Card[] = [
  {
    id: "2",
    deckId: "1",
    question: "q1",
    answer: "a1",
    tags: ["js"],
    box: 1,
    nextReviewAt: "2026-01-10T12:00:00.000Z",
    createdAt: "2026-01-01T12:00:00.000Z",
  },
  {
    id: "3",
    deckId: "1",
    question: "q2",
    answer: "a2",
    tags: ["react"],
    box: 1,
    nextReviewAt: "2026-01-10T12:00:00.000Z",
    createdAt: "2026-01-01T12:00:00.000Z",
  },
];

const dueCards = cards.filter((card) => isCardDue(card));

function renderDeckView() {
  const onBack = vi.fn();

  render(
    <DeckView
      deck={deck}
      cards={cards}
      dueCount={dueCards.length}
      onBack={onBack}
      onAddCard={vi.fn()}
      onDeleteCard={vi.fn()}
      onStartStudy={vi.fn()}
      onUpdateCard={vi.fn()}
    />,
  );

  return {
    onBack,
  };
}

describe("DeckView", () => {
  it("показывает все карточки", () => {
    renderDeckView();

    expect(screen.getByText("q1")).toBeInTheDocument();
    expect(screen.getByText("q2")).toBeInTheDocument();
  });

  it("фильтрует по тегу", async () => {
    const user = userEvent.setup();
    renderDeckView();

    const select = screen.getByRole("combobox");

    await user.selectOptions(select, "js");

    expect(screen.getByText("q1")).toBeInTheDocument();
    expect(screen.queryByText("q2")).not.toBeInTheDocument();
  });

  it("ищет с debounce", async () => {
    const user = userEvent.setup();
    renderDeckView();

    const input = screen.getByPlaceholderText("Текст вопроса или ответа");

    await user.type(input, "q2");

    await waitFor(() => {
      expect(screen.queryByText("q1")).not.toBeInTheDocument();
      expect(screen.getByText("q2")).toBeInTheDocument();
    });
  });

  it("нажатие Escape в просмотре карточки", async () => {
    const user = userEvent.setup();
    const { onBack } = renderDeckView();

    await user.keyboard("{Escape}");
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("нажатие Escape в режиме редактирования карточки", async () => {
    const user = userEvent.setup();
    const { onBack } = renderDeckView();
    const editingButton = screen.getAllByRole("button", {
      name: "Редактировать карточку",
    })[0];

    await user.click(editingButton);

    expect(
      screen.getByRole("button", { name: "Сохранить" }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(onBack).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("button", { name: "Сохранить" }),
    ).not.toBeInTheDocument();
  });
});
