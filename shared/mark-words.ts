import { tokenize, wordKey } from "./tokenize";

export type Marked = { text: string; marked: boolean };

const MIN_STEM = 4;

// Cards saved before forms were stored match the lemma as a whole word, or a word that starts with it.
export function markWords(sentence: string, lemma: string, forms: string[] = []): Marked[] {
  const tokens = tokenize(sentence);
  const wanted = new Set(forms.map(wordKey));
  if (!tokens.some((t) => t.word && wanted.has(wordKey(t.text)))) {
    const key = wordKey(lemma);
    const exact = tokens.find((t) => t.word && wordKey(t.text) === key);
    const stem = key.length >= MIN_STEM ? tokens.find((t) => t.word && wordKey(t.text).startsWith(key)) : undefined;
    const hit = exact ?? stem;
    if (hit) wanted.add(wordKey(hit.text));
  }
  return tokens.map((t) => ({ text: t.text, marked: t.word && wanted.has(wordKey(t.text)) }));
}
