import { NOUN_ARTICLES, WORD_KINDS } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";

type Grammar = {
  kinds: readonly string[];
  lemma: string;
  rules: string;
  readerAddress: string;
  conjunctions: { a2: string; b1: string };
};

const nounRule = (target: TargetLanguage) => `Give every word its type, and ${NOUN_ARTICLES[target].join(" or ")} for every noun.`;

export const GRAMMAR: Record<TargetLanguage, Grammar> = {
  nl: {
    kinds: WORD_KINDS,
    lemma: "Dictionary form; for a split separable verb the full verb (opbellen)",
    rules: `${nounRule("nl")}
Every part of a separable verb, split or not, gets the whole verb as dictionary form, the translation of the whole verb and the type separable-verb. Example: in "Hij breekt de muur af", both "breekt" and "af" get afbreken, "to break down".`,
    readerAddress: "'je'",
    conjunctions: { a2: "'omdat' or 'als'", b1: "omdat, dat, als, wanneer, die" },
  },
  es: {
    kinds: WORD_KINDS.filter((kind) => kind !== "separable-verb"),
    lemma: "Dictionary form: the infinitive for a verb (with -se when reflexive, levantarse), the masculine singular for an adjective",
    rules: `${nounRule("es")} The article is the one that goes with the singular dictionary form, so el agua.
A conjugated verb gets its infinitive as dictionary form. A reflexive verb, with its pronoun, gets the infinitive with -se: in "Ella se levanta", "levanta" gets levantarse, "to get up".`,
    readerAddress: "'tú'",
    conjunctions: { a2: "'porque' or 'cuando'", b1: "porque, que, cuando, si, donde" },
  },
};
