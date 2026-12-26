import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import type { Deck, Card } from "../types/cards";
import { useDebounce } from "../hooks/useDebounce";
import styles from "./DeckView.module.css";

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
    return Array.from(
      new Set(
        tagsString
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag),
      ),
    );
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

    const trimmedTags = parseTags(editingTags);

    onUpdateCard(editingCardId, {
      question: trimmedQuestion,
      answer: trimmedAnswer,
      tags: trimmedTags,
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

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;

      if (event.key !== "Escape") {
        return;
      }

      if (editingCardId !== null) {
        setEditingCardId(null);
        return;
      }

      onBack();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editingCardId, onBack]);

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button type="button" onClick={onBack}>
          Назад
        </button>
        <div className={styles.studyGroup}>
          <p className={styles.dueHint}>Осталось на сегодня {dueCount}</p>
          <button
            className={styles.primaryBtn}
            type="button"
            onClick={onStartStudy}
            disabled={dueCount === 0}
          >
            Тренировать
          </button>
        </div>
      </div>
      <div className={styles.deckHeader}>
        <h2 className={styles.deckTitle}>{deck.title}</h2>
        {deck.description && (
          <p className={styles.deckDescription}>{deck.description}</p>
        )}
      </div>

      <form className={styles.form} onSubmit={handleAddCard}>
        <input
          type="text"
          placeholder="Вопрос"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <textarea
          placeholder="Ответ"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        <div className={styles.formRow}>
          <input
            type="text"
            placeholder="Теги (через запятую)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <button type="submit">Добавить карточку</button>
        </div>
      </form>
      <div className={styles.filters}>
        <input
          className={styles.searchInput}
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
        <p className={styles.emptyState}>Карточек пока нет</p>
      ) : filteredCards.length === 0 ? (
        <p className={styles.emptyState}>По вашему фильтру ничего не найдено</p>
      ) : (
        <ul className={styles.cardList}>
          {filteredCards.map((card) => (
            <li className={styles.cardItem} key={card.id}>
              {editingCardId === card.id ? (
                <form className={styles.editForm} onSubmit={handleSaveEdit}>
                  <input
                    type="text"
                    placeholder="Вопрос"
                    value={editingQuestion}
                    onChange={(e) => setEditingQuestion(e.target.value)}
                  />
                  <textarea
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
                  <div className={styles.cardActions}>
                    <button className={styles.primaryBtn} type="submit">
                      Сохранить
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCardId(null)}
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <strong className={styles.cardQuestion}>
                    {card.question}
                  </strong>
                  <p className={styles.cardAnswer}>{card.answer}</p>
                  <div className={styles.cardMeta}>
                    {card.tags.map((tag) => (
                      <span className={styles.tag} key={tag}>
                        {tag}
                      </span>
                    ))}
                    <p className={styles.boxBadge}>Коробка: {card.box}</p>
                  </div>
                  <div className={styles.cardActions}>
                    <button type="button" onClick={() => handleEditCard(card)}>
                      Редактировать карточку
                    </button>
                    <button
                      className={styles.dangerBtn}
                      type="button"
                      onClick={() => onDeleteCard(card.id)}
                    >
                      Удалить карточку
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
