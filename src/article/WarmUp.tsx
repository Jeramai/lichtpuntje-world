import { useState } from "react";
import type { Style } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";
import type { SavedWord } from "../db";
import type { useStrings } from "../i18n";
import type { CardWord } from "../practice/cards";
import { FlashCard } from "../practice/FlashCard";
import { ReviewCard } from "../practice/ReviewCard";
import type { StudyCard } from "../practice/study-card";
import { useReview } from "../practice/useReview";
import { EXPRESSIONS } from "./expressions";

const shuffled = <T,>(list: T[]) =>
  list
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

type Props = { t: ReturnType<typeof useStrings>; target: TargetLanguage; style: Style; due: StudyCard[]; words: SavedWord[] };

export function WarmUp({ t, target, style, due, words }: Props) {
  const review = useReview(due);
  if (review.current) return <ReviewCard t={t} style={style} review={review} />;
  const source = words.length > 0 ? "words" : "expressions";
  // Saved words load after the due cards, so a new source must start a new deck.
  return <FreeCards key={source} cards={source === "words" ? words : EXPRESSIONS[target]} />;
}

function FreeCards({ cards }: { cards: CardWord[] }) {
  const [deck] = useState(() => shuffled(cards));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const word = deck[index % deck.length];
  if (!word) return null;

  const tap = () => {
    if (!revealed) return setRevealed(true);
    setRevealed(false);
    setIndex((n) => n + 1);
  };
  return <FlashCard card={{ ...word, direction: "read" }} revealed={revealed} onTap={tap} next />;
}
