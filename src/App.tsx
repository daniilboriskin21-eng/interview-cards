import { useState, useEffect } from "react";
import type { SubmitEvent, ChangeEvent } from "react";
import { loadData, saveData } from "./storage/storage";
import type { Deck, Card, ReviewRating } from "./types/cards";
import { DeckView } from "./components/DeckView";
import { isCardDue, reviewCard } from "./logic/spacedRepetition";
import { StudyView } from "./components/StudyView";
import { getDeckStats } from "./logic/stats";
import { exportDeckToJson, parseImportedDeck } from "./storage/deckTransfer";

import styles from "./App.module.css";

function App() {
  const [data, setData] = useState(() => loadData());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);

  const [studyQueue, setStudyQueue] = useState<string[] | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [confirmDeleteDeckId, setConfirmDeleteDeckId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    saveData(data);
  }, [data]);

  function handleAddDeck(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const trimmedDescription = description.trim();

    const newDeck: Deck = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      description: trimmedDescription,
      createdAt: new Date().toISOString(),
    };

    setData((prevData) => ({
      ...prevData,
      decks: [...prevData.decks, newDeck],
    }));

    setTitle("");
    setDescription("");
  }

  function handleDeleteDeck(deckId: string) {
    setData((prevData) => ({
      ...prevData,
      decks: prevData.decks.filter((deck) => deck.id !== deckId),
      cards: prevData.cards.filter((card) => card.deckId !== deckId),
    }));

    if (selectedDeckId === deckId) {
      setSelectedDeckId(null);
      setStudyQueue(null);
    }

    if (editingDeckId === deckId) {
      setEditingDeckId(null);
    }

    if (confirmDeleteDeckId === deckId) {
      setConfirmDeleteDeckId(null);
    }
  }

  function handleAddCard(
    deckId: string,
    card: { question: string; answer: string; tags: string[] },
  ) {
    const newCard: Card = {
      id: crypto.randomUUID(),
      deckId,
      question: card.question,
      answer: card.answer,
      tags: card.tags,
      box: 1,
      nextReviewAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setData((prevData) => ({
      ...prevData,
      cards: [...prevData.cards, newCard],
    }));
  }

  function handleDeleteCard(cardId: string) {
    setData((prevData) => ({
      ...prevData,
      cards: prevData.cards.filter((card) => card.id !== cardId),
    }));
  }

  function handleUpdateCard(
    cardId: string,
    updatedCard: { question?: string; answer?: string; tags?: string[] },
  ) {
    setData((prevData) => ({
      ...prevData,
      cards: prevData.cards.map((card) =>
        card.id === cardId ? { ...card, ...updatedCard } : card,
      ),
    }));
  }

  function handleReviewCard(cardId: string, rating: ReviewRating) {
    setData((prevData) => ({
      ...prevData,
      cards: prevData.cards.map((card) =>
        card.id === cardId ? reviewCard(card, rating) : card,
      ),
    }));

    setStudyQueue((prevData) => {
      if (prevData === null) return null;
      const rest = prevData.filter((id) => id !== cardId);
      if (rating === "again") return [...rest, cardId];
      return rest;
    });
  }

  async function handleImportDeck(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    const text = await file.text();
    input.value = "";
    const exportedDeck = parseImportedDeck(text);
    if (!exportedDeck) {
      setImportError("Произошла ошибка импорта колоды из файла");
      return;
    }
    setImportError(null);

    const now = new Date().toISOString();
    const newDeckId = crypto.randomUUID();

    const newDeck: Deck = {
      id: newDeckId,
      title: exportedDeck.title,
      description: exportedDeck.description,
      createdAt: now,
    };

    const newCards: Card[] = exportedDeck.cards.map((card) => ({
      id: crypto.randomUUID(),
      deckId: newDeckId,
      question: card.question,
      answer: card.answer,
      tags: card.tags,
      box: 1,
      nextReviewAt: now,
      createdAt: now,
    }));

    setData((prev) => ({
      ...prev,
      decks: [...prev.decks, newDeck],
      cards: [...prev.cards, ...newCards],
    }));
  }

  function handleStartEditDeck(deck: Deck) {
    setEditingDeckId(deck.id);
    setEditingTitle(deck.title);
    setEditingDescription(deck.description);
    setConfirmDeleteDeckId(null);
  }

  function handleSaveDeckEdit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = editingTitle.trim();
    const trimmedDescription = editingDescription.trim();
    if (editingDeckId !== null && trimmedTitle) {
      setData((prev) => ({
        ...prev,
        decks: prev.decks.map((deck) =>
          deck.id === editingDeckId
            ? { ...deck, title: trimmedTitle, description: trimmedDescription }
            : deck,
        ),
      }));
      setEditingDeckId(null);
    }
  }

  const selectedDeck = data.decks.find((deck) => deck.id === selectedDeckId);

  if (selectedDeck) {
    const cardsInDeck = data.cards.filter(
      (card) => card.deckId === selectedDeckId,
    );

    const dueCards = cardsInDeck.filter((card) => isCardDue(card));

    if (studyQueue !== null) {
      const sessionCards = studyQueue
        .map((id) => cardsInDeck.find((card) => card.id === id))
        .filter((card): card is Card => card !== undefined);
      return (
        <StudyView
          deckTitle={selectedDeck.title}
          cards={sessionCards}
          onReview={handleReviewCard}
          onExit={() => setStudyQueue(null)}
        />
      );
    }

    return (
      <DeckView
        deck={selectedDeck}
        cards={cardsInDeck}
        dueCount={dueCards.length}
        onBack={() => {
          setSelectedDeckId(null);
          setStudyQueue(null);
        }}
        onAddCard={(card: {
          question: string;
          answer: string;
          tags: string[];
        }) => handleAddCard(selectedDeck.id, card)}
        onDeleteCard={handleDeleteCard}
        onUpdateCard={handleUpdateCard}
        onStartStudy={() => setStudyQueue(dueCards.map((card) => card.id))}
      />
    );
  }

  const decksStat = getDeckStats(data.cards);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Флеш-карточки</h1>
          <p className={styles.subtitle}>
            Интервальное повторение для подготовки к собеседованиям
          </p>
        </div>
        <label className={styles.importBtn}>
          Импорт колоды (JSON)
          <input
            className={styles.hiddenInput}
            type="file"
            accept=".json,application/json"
            onChange={handleImportDeck}
          />
        </label>
      </header>
      {importError && <p className={styles.error}>{importError}</p>}
      <form className={styles.form} onSubmit={handleAddDeck}>
        <input
          type="text"
          placeholder="Название колоды"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Описание колоды"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button className={styles.primaryBtn} type="submit">
          Добавить колоду
        </button>
      </form>

      {data.decks.length === 0 ? (
        <p className={styles.emptyState}>Колод пока нет</p>
      ) : (
        <>
          <div className={styles.summary}>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{decksStat.total}</span>
              <span className={styles.statLabel}>Всего карточек</span>
            </div>
            <div className={styles.statCard}>
              <span className={`${styles.statValue} ${styles.statDue}`}>
                {decksStat.due}
              </span>
              <span className={styles.statLabel}>К повторению</span>
            </div>
            <div className={styles.statCard}>
              <span className={`${styles.statValue} ${styles.statMastered}`}>
                {decksStat.mastered}
              </span>
              <span className={styles.statLabel}>Выучено</span>
            </div>
          </div>
          <ul className={styles.deckGrid}>
            {data.decks.map((deck) => {
              const deckCards = data.cards.filter(
                (card) => card.deckId === deck.id,
              );
              const deckStat = getDeckStats(deckCards);
              return (
                <li className={styles.deckCard} key={deck.id}>
                  {editingDeckId === deck.id ? (
                    <form
                      className={styles.editDeckForm}
                      onSubmit={handleSaveDeckEdit}
                    >
                      <input
                        type="text"
                        placeholder="Название колоды"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Описание колоды"
                        value={editingDescription}
                        onChange={(e) => setEditingDescription(e.target.value)}
                      />
                      <div className={styles.editDeckActions}>
                        <button className={styles.primaryBtn} type="submit">
                          Сохранить
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingDeckId(null)}
                        >
                          Отмена
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <h2 className={styles.deckTitle}>{deck.title}</h2>
                      {deck.description && (
                        <p className={styles.deckDescription}>
                          {deck.description}
                        </p>
                      )}
                      <div className={styles.deckMeta}>
                        <span className={styles.badge}>
                          Всего карточек: {deckStat.total}
                        </span>
                        <span
                          className={`${styles.badge}${deckStat.due > 0 ? ` ${styles.badgeDue}` : ""}`}
                        >
                          Карточек к повторению: {deckStat.due}
                        </span>
                        <span className={styles.badge}>
                          Выучено карточек: {deckStat.mastered}
                        </span>
                      </div>
                      <div className={styles.actions}>
                        <button
                          className={styles.primaryBtn}
                          type="button"
                          onClick={() => setSelectedDeckId(deck.id)}
                        >
                          Открыть колоду
                        </button>
                        <button
                          type="button"
                          onClick={() => exportDeckToJson(deck, deckCards)}
                        >
                          Экспорт JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditDeck(deck)}
                        >
                          Редактировать
                        </button>
                      </div>
                      {confirmDeleteDeckId !== deck.id ? (
                        <button
                          className={styles.dangerBtn}
                          type="button"
                          onClick={() => {
                            setConfirmDeleteDeckId(deck.id);
                            setEditingDeckId(null);
                          }}
                        >
                          Удалить
                        </button>
                      ) : (
                        <div className={styles.confirmBox}>
                          <p
                            className={styles.confirmText}
                          >{`Удалить колоду и ${deckCards.length} карточек?`}</p>
                          <div className={styles.confirmActions}>
                            <button
                              className={styles.confirmDeleteBtn}
                              type="button"
                              onClick={() => handleDeleteDeck(deck.id)}
                            >
                              Да, удалить
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteDeckId(null)}
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
export default App;
