import { describe, expect, test } from "bun:test";
import { cleanEntry } from "../shared/glossary-entry";

const entry = { form: "Bot", lemma: "bot", translation: "bone", meaning: "Hard deel van je lichaam." };

describe("cleanEntry", () => {
  test("keeps the kind and the article of a noun", () => {
    expect(cleanEntry({ ...entry, kind: "noun", article: "het" }, "nl")).toEqual({ ...entry, form: "bot", kind: "noun", article: "het" });
  });

  test("drops an article on a word that is not a noun", () => {
    expect(cleanEntry({ ...entry, kind: "verb", article: "de" }, "nl")).toEqual({ ...entry, form: "bot", kind: "verb" });
  });

  test("drops an empty article and an unknown kind", () => {
    expect(cleanEntry({ ...entry, kind: "interjection", article: "" }, "nl")).toEqual({ ...entry, form: "bot" });
  });

  test("keeps only the articles of the target language", () => {
    const hueso = { form: "Hueso", lemma: "hueso", translation: "bone", meaning: "Parte dura del cuerpo." };
    expect(cleanEntry({ ...hueso, kind: "noun", article: "el" }, "es")).toEqual({ ...hueso, form: "hueso", kind: "noun", article: "el" });
    expect(cleanEntry({ ...hueso, kind: "noun", article: "de" }, "es")).toEqual({ ...hueso, form: "hueso", kind: "noun" });
  });
});
