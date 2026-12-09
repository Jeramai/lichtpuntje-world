import type { WordKind } from "../shared/article";
import type { TargetLanguage } from "../shared/languages";

const KIND_NAMES: Record<TargetLanguage, Partial<Record<WordKind, string>>> = {
  nl: {
    noun: "zelfstandig naamwoord",
    verb: "werkwoord",
    "separable-verb": "scheidbaar werkwoord",
    adjective: "bijvoeglijk naamwoord",
    adverb: "bijwoord",
    preposition: "voorzetsel",
    pronoun: "voornaamwoord",
    article: "lidwoord",
    conjunction: "voegwoord",
    numeral: "telwoord",
    name: "naam",
  },
  es: {
    noun: "sustantivo",
    verb: "verbo",
    adjective: "adjetivo",
    adverb: "adverbio",
    preposition: "preposición",
    pronoun: "pronombre",
    article: "artículo",
    conjunction: "conjunción",
    numeral: "numeral",
    name: "nombre propio",
  },
};

export const kindName = (target: TargetLanguage, kind?: WordKind) => (kind ? KIND_NAMES[target][kind] : undefined);
