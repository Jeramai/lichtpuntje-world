import { useCallback, useEffect, useState } from "react";
import type { TargetLanguage } from "../shared/languages";
import { allWords, deleteCardsOf, deleteWord, putWord, type SavedWord } from "./db";
import { addCard } from "./practice/cards";

// Keyed by lemma: one article, and so one list, has a single language.
export function useSavedWords(target: TargetLanguage) {
  const [words, setWords] = useState<Map<string, SavedWord>>(new Map());

  useEffect(() => {
    void allWords().then((list) => setWords(new Map(list.filter((w) => w.target === target).map((w) => [w.lemma, w]))));
  }, [target]);

  const save = useCallback(
    (word: Omit<SavedWord, "target">) => {
      const saved = { ...word, target };
      setWords((current) => new Map(current).set(saved.lemma, saved));
      void putWord(saved);
      void addCard(saved);
    },
    [target],
  );

  const remove = useCallback(
    (lemma: string) => {
      setWords((current) => {
        const next = new Map(current);
        next.delete(lemma);
        return next;
      });
      void deleteWord(target, lemma);
      void deleteCardsOf(target, lemma);
    },
    [target],
  );

  return { words, save, remove };
}
