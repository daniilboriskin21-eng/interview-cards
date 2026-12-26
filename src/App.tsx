import { useState, useEffect } from "react";
import type { SubmitEvent, ChangeEvent } from "react";
import { loadData, saveData } from "./storage/storage";
import type { Deck, Card, ReviewRating } from "./types/cards";
import { DeckView } from "./components/DeckView";
import { isCardDue, reviewCard } from "./logic/spacedRepetition";
import { StudyView } from "./components/StudyView";
import { getDeckStats } from "./logic/stats";
import { exportDeckToJson, parseImportedDeck } from "./storage/deckTransfer";

function App() {
  const [data, setData] = useState(() => loadData());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);

  const [isStudying, setIsStudying] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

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
      setIsStudying(false);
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

  const selectedDeck = data.decks.find((deck) => deck.id === selectedDeckId);

  if (selectedDeck) {
    const cardsInDeck = data.cards.filter(
      (card) => card.deckId === selectedDeckId,
    );

    const dueCards = cardsInDeck.filter((card) => isCardDue(card));

    if (isStudying) {
      return (
        <StudyView
          deckTitle={selectedDeck.title}
          cards={dueCards}
          onReview={handleReviewCard}
          onExit={() => setIsStudying(false)}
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
          setIsStudying(false);
        }}
        onAddCard={(card: {
          question: string;
          answer: string;
          tags: string[];
        }) => handleAddCard(selectedDeck.id, card)}
        onDeleteCard={handleDeleteCard}
        onUpdateCard={handleUpdateCard}
        onStartStudy={() => setIsStudying(true)}
      />
    );
  }

  const decksStat = getDeckStats(data.cards);

  return (
    <div>
      <form onSubmit={handleAddDeck}>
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
        <button type="submit">Добавить колоду</button>
      </form>

      <label>
        Импорт колоды (JSON)
        <input
          type="file"
          accept=".json,application/json"
          onChange={handleImportDeck}
        />
      </label>
      {importError && <p>{importError}</p>}

      {data.decks.length === 0 ? (
        <p>Колод пока нет</p>
      ) : (
        <div>
          <p>Всего карточек: {decksStat.total}</p>
          <p>Карточек к повторению: {decksStat.due}</p>
          <p>Выучено карточек: {decksStat.mastered}</p>
          <ul>
            {data.decks.map((deck) => {
              const deckCards = data.cards.filter(
                (card) => card.deckId === deck.id,
              );
              const deckStat = getDeckStats(deckCards);
              return (
                <li key={deck.id}>
                  <h2>{deck.title}</h2>
                  {deck.description && <p>{deck.description}</p>}
                  <button
                    type="button"
                    onClick={() => handleDeleteDeck(deck.id)}
                  >
                    Удалить колоду
                  </button>

                  <button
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

                  <p>Всего карточек: {deckStat.total}</p>
                  <p>Карточек к повторению: {deckStat.due}</p>
                  <p>Выучено карточек: {deckStat.mastered}</p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
export default App;
