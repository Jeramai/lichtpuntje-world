import { type ArticleRequest, TOPICS, type WritingProfile } from "../shared/article";
import { isOneOf } from "../shared/is-one-of";
import { parseProfile } from "../shared/profile";
import type { WrittenArticle } from "./content/write";

const MAX_SAVED_WORDS = 5;
const MAX_SKIP_URLS = 30;
const MAX_SENTENCES = 80;
const MAX_SUBJECT = 120;

const strings = (value: unknown, max: number) =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string").slice(0, max) : [];

export function parseArticleRequest(body: unknown): ArticleRequest | null {
  const { topic, profile, savedWords, skipUrls, subject } = (body ?? {}) as Record<string, unknown>;
  const parsed = parseProfile(profile);
  if (!parsed || !isOneOf(TOPICS, topic)) return null;
  return {
    topic,
    profile: parsed,
    savedWords: strings(savedWords, MAX_SAVED_WORDS),
    skipUrls: strings(skipUrls, MAX_SKIP_URLS),
    subject: typeof subject === "string" && subject.trim() ? subject.trim().slice(0, MAX_SUBJECT) : undefined,
  };
}

export function parseGlossRequest(body: unknown): { profile: WritingProfile; article: WrittenArticle } | null {
  const { profile, title, paragraphs } = (body ?? {}) as Record<string, unknown>;
  const parsed = parseProfile(profile);
  if (!parsed || typeof title !== "string" || !Array.isArray(paragraphs)) return null;
  const clean = paragraphs.map((p) => strings(p, MAX_SENTENCES)).filter((p) => p.length);
  if (!clean.length || clean.flat().length > MAX_SENTENCES) return null;
  return { profile: parsed, article: { title, imageQuery: "", paragraphs: clean } };
}
