import { useCallback, useEffect, useState } from "react";
import { allWords, deleteCardsOf, deleteWord, putWord, type SavedWord } from "./db";
import { addCard } from "./practice/cards";

export function useSavedWords() {
  const [words, setWords] = useState<Map<string, SavedWord>>(new Map());

  useEffect(() => {
    void allWords().then((list) => setWords(new Map(list.map((w) => [w.lemma, w]))));
  }, []);

  const save = useCallback((word: SavedWord) => {
    setWords((current) => new Map(current).set(word.lemma, word));
    void putWord(word);
    void addCard(word);
  }, []);

  const remove = useCallback((lemma: string) => {
    setWords((current) => {
      const next = new Map(current);
      next.delete(lemma);
      return next;
    });
    void deleteWord(lemma);
    void deleteCardsOf(lemma);
  }, []);

  return { words, save, remove };
}
