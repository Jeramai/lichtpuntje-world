import type { Topic } from "../../shared/article";
import { generateJson } from "../ai/gemini";
import type { SourceItem } from "./source-item";

const PICK_MODEL = "gemini-3.5-flash-lite";

const SYSTEM = `You pick one news item for a language-learning app that brightens the reader's day and teaches them something real.
Rank the items by positive impact on the world. Best: breakthroughs and progress on problems that matter to many people,
such as medical advances, cures, nature and climate recovery, clever inventions, and discoveries that change what we know.
Weak: cute one-off stories, trivia, celebrity news, product tips. Pick a weak item only when nothing better fits.
Reject items centred on: disasters, accidents, crime, violence, war, politics, elections, lawsuits, layoffs, or suffering
without real progress. A story about an illness is fine when it is about a cure or a real step forward.
The item must fit the requested topic. Return index -1 if no item qualifies.`;

const SCHEMA = {
  type: "object",
  properties: {
    index: { type: "integer", description: "Index of the chosen item, or -1" },
    reason: { type: "string", description: "One short sentence" },
  },
  required: ["index", "reason"],
};

export async function pickItem(apiKey: string, topic: Topic, items: SourceItem[], skipUrls: string[] = []) {
  const candidates = items.filter((item) => !skipUrls.includes(item.url));
  const list = candidates.map((item, i) => `[${i}] ${item.title}\n${item.summary}`).join("\n\n");
  const { data, usage } = await generateJson<{ index: number; reason: string }>({
    apiKey,
    model: PICK_MODEL,
    fallbackModels: ["gemini-3.1-flash-lite"],
    system: SYSTEM,
    prompt: `Topic: ${topic}\n\nItems:\n\n${list}`,
    schema: SCHEMA,
    temperature: 0.4,
  });
  const item: SourceItem | undefined = candidates[data.index];
  return { item, reason: data.reason, usage };
}
