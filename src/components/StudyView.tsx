import { useEffect, useState } from "react";
import type { Card, ReviewRating } from "../types/cards";
import styles from "./StudyView.module.css";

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
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button type="button" onClick={onExit}>
          Назад к колоде
        </button>
        <p className={styles.deckLabel}>Колода: {deckTitle}</p>
        <p className={styles.progress}>Осталось карточек: {cards.length}</p>
      </div>
      {cards.length === 0 ? (
        <div className={styles.done}>
          <p className={styles.doneTitle}>На сегодня всё!</p>
          <p className={styles.doneHint}>
            Все карточки в этой колоде повторены — можно вернуться к списку.
          </p>
        </div>
      ) : (
        <div className={styles.card}>
          <div className={styles.cardMeta}>
            <p className={styles.boxBadge}>Коробка: {cards[0].box}</p>
            {cards[0].tags.map((tag) => (
              <span className={styles.tag} key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <strong className={styles.question}>{cards[0].question}</strong>

          {!isAnswerShown ? (
            <button
              className={styles.showBtn}
              type="button"
              onClick={() => setIsAnswerShown(true)}
            >
              Показать ответ
            </button>
          ) : (
            <>
              <div className={styles.answerBlock}>
                <span className={styles.answerLabel}>Ответ</span>
                <p className={styles.answer}>{cards[0].answer}</p>
              </div>
              <div className={styles.ratings}>
                <button
                  className={`${styles.ratingBtn} ${styles.againBtn}`}
                  type="button"
                  onClick={() => handleReview("again")}
                >
                  Не помню
                </button>
                <button
                  className={`${styles.ratingBtn} ${styles.hardBtn}`}
                  type="button"
                  onClick={() => handleReview("hard")}
                >
                  Сложно
                </button>
                <button
                  className={`${styles.ratingBtn} ${styles.easyBtn}`}
                  type="button"
                  onClick={() => handleReview("easy")}
                >
                  Легко
                </button>
              </div>
            </>
          )}
        </div>
      )}
      <p className={styles.kbdHint}>
        Space — показать ответ · 1–3 — оценка · Esc — назад к колоде
      </p>
    </div>
  );
}
