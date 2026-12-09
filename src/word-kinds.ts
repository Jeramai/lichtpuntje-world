import type { WordKind } from "../shared/article";

const KIND_NAMES: Partial<Record<WordKind, string>> = {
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
};

export const kindName = (kind?: WordKind) => (kind ? KIND_NAMES[kind] : undefined);
