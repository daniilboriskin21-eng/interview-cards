import { useState } from "react";
import type { SubmitEvent } from "react";

import type { Deck, Card } from "../types/cards";

import { useDebounce } from "../hooks/useDebounce";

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

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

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

  const normalizedQuery = useDebounce(searchQuery, 300).trim().toLowerCase();

  const uniqueTags = Array.from(
    new Set(cards.flatMap((card) => card.tags)),
  ).sort();

  const effectiveTag = uniqueTags.includes(selectedTag) ? selectedTag : "";

  const filteredCards = cards.filter((card) => {
    const matchesQuery =
      normalizedQuery === "" ||
      card.question.toLowerCase().includes(normalizedQuery) ||
      card.answer.toLowerCase().includes(normalizedQuery);
    const matchesTags = effectiveTag === "" || card.tags.includes(effectiveTag);

    return matchesQuery && matchesTags;
  });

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
      <div>
        <input
          type="search"
          placeholder="Текст вопроса или ответа"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {uniqueTags.length > 0 && (
          <select
            value={effectiveTag}
            onChange={(e) => setSelectedTag(e.target.value)}
          >
            <option value="">Все теги</option>
            {uniqueTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}
        {(searchQuery || effectiveTag) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedTag("");
            }}
          >
            Сбросить фильтры
          </button>
        )}
      </div>
      {cards.length === 0 ? (
        <p>Карточек пока нет</p>
      ) : filteredCards.length === 0 ? (
        <p>По вашему фильтру ничего не найдено</p>
      ) : (
        <ul>
          {filteredCards.map((card) => (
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
