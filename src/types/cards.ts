export type ReviewRating = "again" | "hard" | "easy";

export type LeitnerBox = 1 | 2 | 3 | 4 | 5;

export interface Card {
  id: string;
  deckId: string;
  question: string;
  answer: string;
  tags: string[];
  box: LeitnerBox;
  nextReviewAt: string; // ISO 8601 date string
  createdAt: string; // ISO 8601 date string
}

export interface Deck {
  id: string;
  title: string;
  description: string;
  createdAt: string; // ISO 8601 date string
}
