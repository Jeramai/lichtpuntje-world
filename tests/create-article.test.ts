import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { streamArticle } from "../server/content/create-article";

const EMPTY_PAGE = "https://news.test/empty";
const FULL_PAGE = "https://news.test/full";
const profile = { target: "nl", native: "en", level: "B1", style: "relaxed", length: "short" } as const;
const feedOf = (urls: string[]) =>
  urls.map((url) => `<item><title>${url}</title><link>${url}</link><description>Short.</description></item>`).join("");
const write = async () => {
  for await (const { event } of streamArticle("key", { topic: "animals", profile }, "id")) if (event.type === "text") return event.article;
};
const answer = (data: unknown) => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] });

const quiet = spyOn(console, "log");
const fetching = spyOn(globalThis, "fetch");
afterEach(() => {
  fetching.mockReset();
  quiet.mockReset();
});

function serve(urls: string[]) {
  quiet.mockImplementation(() => undefined);
  fetching.mockImplementation((async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    if (url === EMPTY_PAGE) return new Response("<p>Accept cookies</p>");
    if (url === FULL_PAGE) return new Response(`<p>${"A long and real paragraph of text. ".repeat(20)}</p>`);
    if (!url.includes("generativelanguage")) return new Response(feedOf(urls));
    const body = String(init?.body);
    if (body.includes("You pick one news item")) return answer({ index: body.includes("[0]") ? 0 : -1, reason: "none left" });
    if (body.includes("titleTranslation")) return answer({ titleTranslation: "T", translations: ["Hi."], glossary: [] });
    return answer({ title: "Titel", imageQuery: "", paragraphs: [["Hallo."]] });
  }) as typeof fetch);
}

describe("streamArticle", () => {
  test("picks again when a page has no text", async () => {
    serve([EMPTY_PAGE, FULL_PAGE]);
    const article = await write();
    expect(article?.source.url).toBe(FULL_PAGE);
  });

  test("falls back to the headline when no page has text", async () => {
    serve([EMPTY_PAGE]);
    const article = await write();
    expect(article?.source.url).toBe(EMPTY_PAGE);
  });
});
