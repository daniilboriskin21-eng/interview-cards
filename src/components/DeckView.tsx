import { useState } from "react";
import type { SubmitEvent } from "react";

import type { Deck, Card } from "../types/cards";

interface DeckViewProps {
  deck: Deck;
  cards: Card[];
  onBack: () => void;
  onAddCard: (card: {
    question: string;
    answer: string;
    tags: string[];
  }) => void;
  onDeleteCard: (cardId: string) => void;
}

export function DeckView({
  deck,
  cards,
  onBack,
  onAddCard,
  onDeleteCard,
}: DeckViewProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [tags, setTags] = useState("");

  function handleAddCard(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    const trimmedAnswer = answer.trim();
    if (!trimmedQuestion || !trimmedAnswer) return;

    const trimmedTags = tags
      .trim()
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag);

    onAddCard({
      question: trimmedQuestion,
      answer: trimmedAnswer,
      tags: trimmedTags,
    });

    setQuestion("");
    setAnswer("");
    setTags("");
  }

  return (
    <div>
      <button type="button" onClick={onBack}>
        Назад
      </button>

      <div>{deck.title}</div>
      <div>{deck.description}</div>

      <form onSubmit={handleAddCard}>
        <input
          type="text"
          placeholder="Вопрос"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <input
          type="text"
          placeholder="Ответ"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <input
          type="text"
          placeholder="Теги (через запятую)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <button type="submit">Добавить карточку</button>
      </form>

      {cards.length === 0 ? (
        <p>Карточек пока нет</p>
      ) : (
        <ul>
          {cards.map((card) => (
            <li key={card.id}>
              <strong>{card.question}</strong>
              <p>{card.answer}</p>
              {card.tags.length > 0 && <p>Теги: {card.tags.join(", ")}</p>}
              <p>Коробка: {card.box}</p>
              <button type="button" onClick={() => onDeleteCard(card.id)}>
                Удалить карточку
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
