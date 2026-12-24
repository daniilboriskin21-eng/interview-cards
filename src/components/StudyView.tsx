import { useEffect, useState } from "react";

import type { Card, ReviewRating } from "../types/cards";

interface StudyViewProps {
  deckTitle: string;
  cards: Card[];
  onReview: (cardId: string, rating: ReviewRating) => void;
  onExit: () => void;
}

export function StudyView({
  deckTitle,
  cards,
  onReview,
  onExit,
}: StudyViewProps) {
  const [isAnswerShown, setIsAnswerShown] = useState(false);

  function handleReview(rating: ReviewRating) {
    onReview(cards[0].id, rating);
    setIsAnswerShown(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;

      if (event.key === "Escape") {
        onExit();
        return;
      }

      if (cards.length === 0) return;

      if (!isAnswerShown && event.key === " ") {
        event.preventDefault();
        setIsAnswerShown(true);
      }

      if (isAnswerShown && event.key === "1") {
        onReview(cards[0].id, "again");
        setIsAnswerShown(false);
      }

      if (isAnswerShown && event.key === "2") {
        onReview(cards[0].id, "hard");
        setIsAnswerShown(false);
      }

      if (isAnswerShown && event.key === "3") {
        onReview(cards[0].id, "easy");
        setIsAnswerShown(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cards, isAnswerShown, onExit, onReview]);

  return (
    <>
      <button type="button" onClick={onExit}>
        Назад к колоде
      </button>
      <p>Колода: {deckTitle}</p>
      {cards.length === 0 ? (
        <p>Сегодня нет карточек для повторения</p>
      ) : (
        <>
          <strong>{cards[0].question}</strong>
          {cards[0].tags.length > 0 && <p>Теги: {cards[0].tags.join(", ")}</p>}
          <p>Коробка: {cards[0].box}</p>
          <p>Осталось карточек: {cards.length}</p>
          {!isAnswerShown ? (
            <button type="button" onClick={() => setIsAnswerShown(true)}>
              Показать ответ (Space)
            </button>
          ) : (
            <>
              <strong>Ответ: {cards[0].answer}</strong>
              <button type="button" onClick={() => handleReview("again")}>
                Не помню (1)
              </button>
              <button type="button" onClick={() => handleReview("hard")}>
                Сложно (2)
              </button>
              <button type="button" onClick={() => handleReview("easy")}>
                Легко (3)
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}
