import { useEffect, useState } from "react";
import type { TargetLanguage } from "../../shared/languages";
import { dueCards } from "./cards";
import type { StudyCard } from "./study-card";

const MAX_DUE = 20;

export function useDueCards(target: TargetLanguage, version = 0) {
  const [cards, setCards] = useState<StudyCard[]>();
  useEffect(() => {
    void dueCards(target, MAX_DUE).then(setCards);
  }, [target, version]);
  return cards;
}
