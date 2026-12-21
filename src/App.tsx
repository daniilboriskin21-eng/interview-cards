import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { loadData, saveData } from "./storage/storage";
import type { Deck } from "./types/cards";

function App() {
  const [data, setData] = useState(() => loadData());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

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
  }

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

      {data.decks.length === 0 ? (
        <p>Колод пока нет</p>
      ) : (
        <ul>
          {data.decks.map((deck) => (
            <li key={deck.id}>
              <h2>{deck.title}</h2>
              {deck.description && <p>{deck.description}</p>}
              <button type="button" onClick={() => handleDeleteDeck(deck.id)}>
                Удалить колоду
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
export default App;
