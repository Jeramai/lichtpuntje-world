import { describe, expect, test } from "bun:test";
import { cleanEntry } from "../shared/glossary-entry";

const entry = { form: "Bot", lemma: "bot", translation: "bone", meaning: "Hard deel van je lichaam." };

describe("cleanEntry", () => {
  test("keeps the kind and the article of a noun", () => {
    expect(cleanEntry({ ...entry, kind: "noun", article: "het" })).toEqual({ ...entry, form: "bot", kind: "noun", article: "het" });
  });

  test("drops an article on a word that is not a noun", () => {
    expect(cleanEntry({ ...entry, kind: "verb", article: "de" })).toEqual({ ...entry, form: "bot", kind: "verb" });
  });

  test("drops an empty article and an unknown kind", () => {
    expect(cleanEntry({ ...entry, kind: "interjection", article: "" })).toEqual({ ...entry, form: "bot" });
  });
});
