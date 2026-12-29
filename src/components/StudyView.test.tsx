import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { StudyView } from "./StudyView";
import type { Card } from "../types/cards";

const card: Card = {
  id: "1",
  deckId: "1",
  question: "q1",
  answer: "a1",
  tags: ["js"],
  box: 1,
  nextReviewAt: "2026-01-10T12:00:00.000Z",
  createdAt: "2026-01-01T12:00:00.000Z",
};

function renderStudyView(cardsList = [card]) {
  const onReview = vi.fn();
  const onExit = vi.fn();

  render(
    <StudyView
      deckTitle="deck1"
      cards={cardsList}
      onExit={onExit}
      onReview={onReview}
    />,
  );

  return { onReview, onExit };
}

describe("StudyView", () => {
  it("пустой список", () => {
    renderStudyView([]);

    expect(screen.getByText("На сегодня всё!")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Показать ответ" }),
    ).not.toBeInTheDocument();
  });

  it("показ ответа по клику", async () => {
    const user = userEvent.setup();
    renderStudyView();

    expect(screen.getByText("q1")).toBeInTheDocument();
    expect(screen.queryByText("a1")).not.toBeInTheDocument();

    const button = screen.getByText("Показать ответ");

    await user.click(button);
    expect(screen.getByText("a1")).toBeInTheDocument();
    expect(screen.getByText("Не помню")).toBeInTheDocument();
    expect(screen.getByText("Сложно")).toBeInTheDocument();
    expect(screen.getByText("Легко")).toBeInTheDocument();
  });

  it("оценка кнопкой", async () => {
    const user = userEvent.setup();
    const { onReview } = renderStudyView();
    const button = screen.getByText("Показать ответ");
    await user.click(button);

    const buttonEasy = screen.getByText("Легко");
    await user.click(buttonEasy);

    expect(onReview).toHaveBeenCalledWith("1", "easy");
    expect(screen.getByText("Показать ответ")).toBeInTheDocument();
  });

  it("горячие клавиши", async () => {
    const user = userEvent.setup();
    const { onReview } = renderStudyView();
    await user.keyboard(" ");

    expect(screen.getByText("a1")).toBeInTheDocument();
    expect(screen.getByText("Не помню")).toBeInTheDocument();
    expect(screen.getByText("Сложно")).toBeInTheDocument();
    expect(screen.getByText("Легко")).toBeInTheDocument();

    await user.keyboard("2");

    expect(onReview).toHaveBeenCalledWith("1", "hard");
    expect(screen.getByText("Показать ответ")).toBeInTheDocument();
  });

  it("выход по Escape", async () => {
    const user = userEvent.setup();
    const { onExit } = renderStudyView();
    await user.keyboard("{Escape}");

    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
