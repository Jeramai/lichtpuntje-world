import { type ArticleRequest, TOPICS, type WritingProfile } from "../shared/article";
import { isOneOf } from "../shared/is-one-of";
import { parseProfile } from "../shared/profile";
import type { WrittenArticle } from "./content/write";

const MAX_SAVED_WORDS = 5;
const MAX_SKIP_URLS = 30;
const MAX_SENTENCES = 80;

const strings = (value: unknown, max: number) =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, max) : [];

export function parseArticleRequest(body: unknown): ArticleRequest | null {
  const { topic, profile, savedWords, skipUrls, followUpOf } = (body ?? {}) as Record<string, unknown>;
  const parsed = parseProfile(profile);
  if (!parsed || !isOneOf(TOPICS, topic)) return null;
  return {
    topic,
    profile: parsed,
    savedWords: strings(savedWords, MAX_SAVED_WORDS),
    skipUrls: strings(skipUrls, MAX_SKIP_URLS),
    followUpOf: isUuid(followUpOf) ? followUpOf : undefined,
  };
}

export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

// Articles read before the move to the server exist only on the device, so they still send their text.
export function parseGlossRequest(body: unknown): { profile: WritingProfile; articleId?: string; article?: WrittenArticle } | null {
  const { profile, articleId, title, paragraphs } = (body ?? {}) as Record<string, unknown>;
  const parsed = parseProfile(profile);
  if (!parsed) return null;
  if (isUuid(articleId)) return { profile: parsed, articleId };
  if (typeof title !== "string" || !Array.isArray(paragraphs)) return null;
  const clean = paragraphs.map((p) => strings(p, MAX_SENTENCES)).filter((p) => p.length);
  if (!clean.length || clean.flat().length > MAX_SENTENCES) return null;
  return { profile: parsed, article: { title, imageQuery: "", paragraphs: clean } };
}

export const parseMarks = (body: unknown): { liked: boolean; feel: "easy" | "hard" | null } | null => {
  const { liked, feel } = (body ?? {}) as Record<string, unknown>;
  if (typeof liked !== "boolean" || !(feel === null || feel === "easy" || feel === "hard")) return null;
  return { liked, feel };
};
