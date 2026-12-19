import type { Card, LeitnerBox, ReviewRating } from "../types/cards";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const BOX_INTERVAL_DAYS: Record<LeitnerBox, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

const NEXT_BOX: Record<LeitnerBox, LeitnerBox> = {
  1: 2,
  2: 3,
  3: 4,
  4: 5,
  5: 5,
};

export function reviewCard(
  card: Card,
  rating: ReviewRating,
  now: Date = new Date(),
): Card {
  let newBox: LeitnerBox = card.box;
  switch (rating) {
    case "again":
      newBox = 1;
      break;
    case "hard":
      break;
    case "easy":
      newBox = NEXT_BOX[card.box];
      break;
  }

  const intervalDays = BOX_INTERVAL_DAYS[newBox];
  const nextReviewAt = new Date(
    now.getTime() + intervalDays * MS_PER_DAY,
  ).toISOString();

  return { ...card, box: newBox, nextReviewAt };
}

export function isCardDue(card: Card, now: Date = new Date()): boolean {
  return new Date(card.nextReviewAt).getTime() <= now.getTime();
}
