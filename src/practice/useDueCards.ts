import { useEffect, useState } from "react";
import { dueCards } from "./cards";
import type { StudyCard } from "./study-card";

const MAX_DUE = 20;

export function useDueCards(version = 0) {
  const [cards, setCards] = useState<StudyCard[]>();
  useEffect(() => {
    void dueCards(MAX_DUE).then(setCards);
  }, [version]);
  return cards;
}
