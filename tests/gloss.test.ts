import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { glossArticle } from "../server/content/gloss";

const profile = { target: "nl", native: "en", level: "B1", style: "relaxed", length: "short" } as const;
const entry = (form: string) => ({ form, lemma: form, translation: "x", meaning: "" });
const answer = (data: unknown) => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] });
const gloss = (sentences: string[]) => glossArticle("key", profile, { title: "Titel", imageQuery: "", paragraphs: [sentences] });

const fetching = spyOn(globalThis, "fetch");
afterEach(() => fetching.mockReset());

describe("glossArticle", () => {
  test("removes a list number and keeps a decimal number", async () => {
    const glossary = ["titel", "veel", "mensen"].map(entry);
    fetching.mockResolvedValue(answer({ titleTranslation: "T", translations: ["1.5 million people.", "2. Many people."], glossary }));
    expect((await gloss(["Veel mensen.", "Veel mensen."])).data.translations).toEqual(["1.5 million people.", "Many people."]);
  });

  test("keeps the first result when the call for a missing word fails", async () => {
    const quiet = spyOn(console, "error").mockImplementation(() => undefined);
    const first = { titleTranslation: "T", translations: ["Many people."], glossary: ["titel", "veel"].map(entry) };
    fetching.mockResolvedValue(new Response("no", { status: 400 }));
    fetching.mockResolvedValueOnce(answer(first));
    const { data } = await gloss(["Veel mensen."]);
    expect(data.partial).toBe(true);
    expect(data.translations).toEqual(["Many people."]);
    expect(data.glossary.map((g) => g.form)).toEqual(["titel", "veel"]);
    quiet.mockRestore();
  });
});
