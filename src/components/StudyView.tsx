import { useState } from "react";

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
              Показать ответ
            </button>
          ) : (
            <>
              <strong>Ответ: {cards[0].answer}</strong>
              <button
                type="button"
                onClick={() => {
                  onReview(cards[0].id, "again");
                  setIsAnswerShown(false);
                }}
              >
                Не помню
              </button>
              <button
                type="button"
                onClick={() => {
                  onReview(cards[0].id, "hard");
                  setIsAnswerShown(false);
                }}
              >
                Сложно
              </button>
              <button
                type="button"
                onClick={() => {
                  onReview(cards[0].id, "easy");
                  setIsAnswerShown(false);
                }}
              >
                Легко
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}
