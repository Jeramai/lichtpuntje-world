import { describe, expect, test } from "bun:test";
import { markWords } from "../shared/mark-words";

const marked = (sentence: string, lemma: string, forms?: string[]) =>
  markWords(sentence, lemma, forms)
    .filter((part) => part.marked)
    .map((part) => part.text);

describe("markWords", () => {
  test("marks a whole word and not the same letters inside another word", () => {
    expect(marked("De botten worden dunner en minder sterk. Wetenschappers in Leipzig", "in")).toEqual(["in"]);
  });

  test("marks both parts of a split separable verb from its forms", () => {
    expect(marked("Hij breekt de muur af.", "afbreken", ["breekt", "af", "afbreken"])).toEqual(["breekt", "af"]);
  });

  test("marks an inflected word that starts with the lemma", () => {
    expect(marked("Het aantal reusachtige dieren is gestegen.", "dier")).toEqual(["dieren"]);
  });

  test("does not stretch a short lemma into a longer word", () => {
    expect(marked("Dat is ingewikkeld.", "in")).toEqual([]);
  });

  test("ignores case", () => {
    expect(marked("Walvisvangst is verboden.", "walvisvangst")).toEqual(["Walvisvangst"]);
  });
});
