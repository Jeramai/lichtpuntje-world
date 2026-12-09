import { type GlossaryEntry, NOUN_ARTICLES, WORD_KINDS } from "./article";
import { isOneOf } from "./is-one-of";
import { wordKey } from "./tokenize";

export type RawEntry = Omit<GlossaryEntry, "kind" | "article"> & { kind?: string; article?: string };

export function cleanEntry({ kind, article, ...entry }: RawEntry): GlossaryEntry {
  const cleaned: GlossaryEntry = { ...entry, form: wordKey(entry.form) };
  if (isOneOf(WORD_KINDS, kind)) cleaned.kind = kind;
  if (kind === "noun" && isOneOf(NOUN_ARTICLES, article)) cleaned.article = article;
  return cleaned;
}
