import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { writeArticle } from "../server/content/write";

const profile = { target: "nl", native: "en", level: "B1", style: "relaxed", length: "short" } as const;
const write = () => writeArticle("key", profile, { title: "Title", text: "Text" });
const answer = (title: string) =>
  Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ title, imageQuery: "", paragraphs: [] }) }] } }] });
const refused = () => Response.json({ error: { message: "quota" } }, { status: 429 });

const fetching = spyOn(globalThis, "fetch");
const timer = spyOn(globalThis, "setTimeout");
let asked: string[] = [];
let aborted: string[] = [];

type Reply = (model: string) => Response | "hangs";
const reply = (to: Reply) =>
  fetching.mockImplementation(((input: string, { signal }: { signal: AbortSignal }) => {
    const model = input.split("/models/")[1]?.split(":")[0] ?? "";
    asked.push(model);
    const response = to(model);
    if (response !== "hangs") return Promise.resolve(response);
    return new Promise((_, reject) => {
      signal.addEventListener("abort", () => {
        aborted.push(model);
        reject(signal.reason);
      });
    });
  }) as unknown as typeof fetch);
const skipHeadStart = () => timer.mockImplementation(((done: () => void) => queueMicrotask(done)) as unknown as typeof setTimeout);

beforeEach(() => {
  asked = [];
  aborted = [];
});
afterEach(() => {
  fetching.mockReset();
  timer.mockReset();
});

describe("writeArticle", () => {
  test("uses only the best model when it answers in time", async () => {
    timer.mockImplementation((() => 0) as unknown as typeof setTimeout);
    reply(answer);
    expect((await write()).data.title).toBe("gemini-3.5-flash");
    expect(asked).toEqual(["gemini-3.5-flash"]);
  });

  test("takes the fast model when the best one hangs, and stops the best one", async () => {
    skipHeadStart();
    reply((model) => (model.includes("lite") ? answer(model) : "hangs"));
    expect((await write()).data.title).toBe("gemini-3.5-flash-lite");
    expect(aborted).toEqual(["gemini-3.5-flash"]);
    await Bun.sleep(0);
    expect(asked).toEqual(["gemini-3.5-flash", "gemini-3.5-flash-lite"]);
  });

  test("does not wait for the head start when every best model refuses", async () => {
    timer.mockImplementation((() => 0) as unknown as typeof setTimeout);
    reply((model) => (model.includes("lite") ? answer(model) : refused()));
    expect((await write()).data.title).toBe("gemini-3.5-flash-lite");
  });

  test("names each error when no model answers", async () => {
    skipHeadStart();
    reply(refused);
    await expect(write()).rejects.toThrow(/gemini-3.8-flash 429.*gemini-3.1-flash-lite 429/);
  });
});
