import { type FollowUp, LENGTHS, type Level, type Style, type WritingProfile } from "../../shared/article";
import { languageName, type TargetLanguage } from "../../shared/languages";
import { generateJson } from "../ai/gemini";
import { GRAMMAR } from "./grammar";

const BEST_MODELS = { model: "gemini-3.5-flash", fallbackModels: ["gemini-3.7-flash", "gemini-3.8-flash"] };
const FAST_MODELS = { model: "gemini-3.5-flash-lite", fallbackModels: ["gemini-3.1-flash-lite"] };
const HEAD_START_MS = 8000;

const levelGuide = (level: Level, target: TargetLanguage) => {
  const { conjunctions } = GRAMMAR[target];
  const guide: Record<Level, string> = {
    A1: "Very short sentences, present tense only, the 500 most common words, no subordinate clauses.",
    A2: `Short sentences, present and perfect tense, common everyday words, few subordinate clauses with ${conjunctions.a2}.`,
    B1: `Clear sentences of medium length, present, perfect and simple past tense, everyday vocabulary plus a few topic words that the context explains, some subordinate clauses (${conjunctions.b1}). A few common expressions are fine when the context makes them clear.`,
    B2: "Natural sentences with varied structure, all common tenses including the passive, a wider vocabulary with topic-specific words, and common idioms.",
    C1: "Rich, natural prose as in a quality magazine, with varied vocabulary and idiom.",
  };
  return guide[level];
};

const STYLE_GUIDE: Record<Style, string> = {
  relaxed: "Warm and calm, like a friend telling you something nice over coffee.",
  neutral: "Friendly and clear, like a good news site.",
  playful: "Light and witty, with a little gentle humour that stays easy to understand.",
  "hype-man":
    "Big, energetic encouragement: enthusiastic, upbeat, celebrating the story and the reader. Short exclamations are fine, but keep every sentence at the requested level.",
};

const addressOf = (style: Style, target: TargetLanguage) =>
  `Address the reader as ${GRAMMAR[target].readerAddress}${style === "neutral" ? " only when natural" : ""}.`;

const SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    imageQuery: { type: "string", description: "The main subject in 1 to 4 English words, for a Wikipedia image search" },
    followUp: {
      type: "object",
      description: "One related subject the reader would enjoy reading about next",
      properties: {
        subject: { type: "string", description: "The exact title of an English Wikipedia article about that subject" },
        idea: { type: "string", description: "The subject as a short, inviting topic of 2 to 6 words in the article's language" },
      },
      required: ["subject", "idea"],
    },
    paragraphs: {
      type: "array",
      description: "3 to 5 paragraphs, each a list of sentences",
      items: { type: "array", items: { type: "string" } },
    },
  },
  required: ["title", "imageQuery", "followUp", "paragraphs"],
};

export type WrittenArticle = { title: string; imageQuery: string; followUp?: FollowUp; paragraphs: string[][] };

function system(profile: WritingProfile) {
  return `You write short, positive articles in ${languageName(profile.target)} for adult language learners.
The goal is to brighten the reader's day and teach them something real: every article is about progress or discovery.
Never dwell on suffering, death, danger or conflict. When the story solves a problem, such as an illness or pollution, name the problem in one sentence and spend the article on the progress.

Rules:
- Use only facts from the source. Never invent names, numbers, quotes or details. Widely known general background is fine.
- Retell the story in your own words. Do not translate the source sentence by sentence.
- Teach: explain what was found or made, how it works and why it matters for people or the planet.
- Level ${profile.level}: ${levelGuide(profile.level, profile.target)}
- Style: ${STYLE_GUIDE[profile.style]} ${addressOf(profile.style, profile.target)}
- Length: between ${Math.round(LENGTHS[profile.length] * 0.8)} and ${Math.round(LENGTHS[profile.length] * 1.2)} words, in 3 to 5 paragraphs, with a short title. If the source is short, add widely known background about the subject instead of invented details.
- No emojis.
- Follow-up: one related subject that is positive in the same way, not the same story again. Write its idea in ${languageName(profile.target)}, at the reader's level.`;
}

export async function writeArticle(
  apiKey: string,
  profile: WritingProfile,
  source: { title: string; text: string },
  savedWords: string[] = [],
) {
  const reuse = savedWords.length
    ? `\nIf it fits naturally, use some of these words the reader is learning: ${savedWords.join(", ")}.`
    : "";
  const stop = new AbortController();
  const ask = (models: typeof BEST_MODELS) =>
    generateJson<WrittenArticle>({
      apiKey,
      ...models,
      system: system(profile),
      prompt: `Source title: ${source.title}\n\nSource text:\n${source.text}${reuse}`,
      schema: SCHEMA,
      signal: stop.signal,
    });

  const best = ask(BEST_MODELS);
  const headStart = new Promise<undefined>((resolve) => setTimeout(resolve, HEAD_START_MS));
  const early = await Promise.race([best.catch(() => undefined), headStart]);
  if (early) return early;
  try {
    return await Promise.any([best, ask(FAST_MODELS)]);
  } catch (error) {
    throw error instanceof AggregateError ? new Error(error.errors.map(String).join(" | ")) : error;
  } finally {
    stop.abort();
  }
}
