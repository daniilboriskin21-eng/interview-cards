import { useState } from "react";
import type { SubmitEvent } from "react";

import type { Deck, Card } from "../types/cards";

interface DeckViewProps {
  deck: Deck;
  cards: Card[];
  dueCount: number;
  onBack: () => void;
  onAddCard: (card: {
    question: string;
    answer: string;
    tags: string[];
  }) => void;
  onDeleteCard: (cardId: string) => void;
  onUpdateCard: (
    cardId: string,
    updatedCard: { question: string; answer: string; tags: string[] },
  ) => void;
  onStartStudy: () => void;
}

export function DeckView({
  deck,
  cards,
  dueCount,
  onBack,
  onAddCard,
  onDeleteCard,
  onUpdateCard,
  onStartStudy,
}: DeckViewProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [tags, setTags] = useState("");

  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState("");
  const [editingAnswer, setEditingAnswer] = useState("");
  const [editingTags, setEditingTags] = useState("");

  function parseTags(tagsString: string): string[] {
    return tagsString
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag);
  }

  function handleAddCard(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    const trimmedAnswer = answer.trim();
    if (!trimmedQuestion || !trimmedAnswer) return;

    const trimmedTags = parseTags(tags);

    onAddCard({
      question: trimmedQuestion,
      answer: trimmedAnswer,
      tags: trimmedTags,
    });

    setQuestion("");
    setAnswer("");
    setTags("");
  }

  function handleEditCard(card: Card) {
    setEditingCardId(card.id);
    setEditingQuestion(card.question);
    setEditingAnswer(card.answer);
    setEditingTags(card.tags.join(", "));
  }

  function handleSaveEdit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingCardId === null) return;
    const trimmedQuestion = editingQuestion.trim();
    const trimmedAnswer = editingAnswer.trim();
    if (!trimmedQuestion || !trimmedAnswer) return;

    const trimmeredTags = parseTags(editingTags);

    onUpdateCard(editingCardId, {
      question: trimmedQuestion,
      answer: trimmedAnswer,
      tags: trimmeredTags,
    });
    setEditingCardId(null);
  }

  return (
    <div>
      <button type="button" onClick={onBack}>
        Назад
      </button>
      <div>{deck.title}</div>
      <div>{deck.description}</div>
      <button type="button" onClick={onStartStudy} disabled={dueCount === 0}>
        Тренировать
      </button>{" "}
      <p>Осталось на сегодня {dueCount}</p>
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
              {editingCardId === card.id ? (
                <form onSubmit={handleSaveEdit}>
                  <input
                    type="text"
                    placeholder="Вопрос"
                    value={editingQuestion}
                    onChange={(e) => setEditingQuestion(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Ответ"
                    value={editingAnswer}
                    onChange={(e) => setEditingAnswer(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Теги (через запятую)"
                    value={editingTags}
                    onChange={(e) => setEditingTags(e.target.value)}
                  />
                  <button type="submit">Сохранить</button>
                  <button type="button" onClick={() => setEditingCardId(null)}>
                    Отмена
                  </button>
                </form>
              ) : (
                <>
                  <strong>{card.question}</strong>
                  <p>{card.answer}</p>
                  {card.tags.length > 0 && <p>Теги: {card.tags.join(", ")}</p>}
                  <p>Коробка: {card.box}</p>
                  <button type="button" onClick={() => onDeleteCard(card.id)}>
                    Удалить карточку
                  </button>
                  <button type="button" onClick={() => handleEditCard(card)}>
                    Редактировать карточку
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
