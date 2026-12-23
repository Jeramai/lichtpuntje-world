import type { LanguageCode, TargetLanguage } from "./languages";

export const TOPICS = ["fun-facts", "music", "animals", "science", "plants", "food"] as const;
export type Topic = (typeof TOPICS)[number];

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export type Level = (typeof LEVELS)[number];

export const STYLES = ["relaxed", "neutral", "playful", "hype-man"] as const;
export type Style = (typeof STYLES)[number];

export const DAILY_ARTICLES = 3;

export const LENGTHS = { short: 150, medium: 300, long: 500 } as const;
export type Length = keyof typeof LENGTHS;

export type WritingProfile = {
  target: TargetLanguage;
  native: LanguageCode;
  level: Level;
  style: Style;
  length: Length;
};

type Sentence = { text: string; translation: string };

export const WORD_KINDS = [
  "noun",
  "verb",
  "separable-verb",
  "adjective",
  "adverb",
  "preposition",
  "pronoun",
  "article",
  "conjunction",
  "numeral",
  "name",
  "other",
] as const;
export type WordKind = (typeof WORD_KINDS)[number];
export const NOUN_ARTICLES = { nl: ["de", "het"], es: ["el", "la"] } as const satisfies Record<TargetLanguage, readonly string[]>;
type NounArticle = (typeof NOUN_ARTICLES)[TargetLanguage][number];

export type WordFacts = { kind?: WordKind; article?: NounArticle };

// Articles and cards from before 2026-12-09 have no kind or article.
export type GlossaryEntry = { form: string; lemma: string; translation: string; meaning: string; kind?: WordKind; article?: NounArticle };

export type ArticleImage = { url: string; credit: string; link: string };

export type FollowUp = { subject: string; idea: string };

export type Article = {
  topic: Topic;
  image?: ArticleImage;
  title: string;
  titleTranslation: string;
  paragraphs: Sentence[][];
  glossary: GlossaryEntry[];
  source: { title: string; url: string };
  profile: WritingProfile;
  model: string;
  createdAt: string;
  followUp?: FollowUp;
};

export type ArticleText = Pick<Article, "topic" | "title" | "source" | "profile" | "model" | "createdAt" | "followUp"> & {
  paragraphs: string[][];
};

// `partial`: a call failed, so some words have no help yet and the device asks again later.
export type ArticleGloss = { partial?: boolean; titleTranslation: string; translations: string[]; glossary: GlossaryEntry[] };

export type ArticleEvent =
  | { type: "text"; id: string; article: ArticleText }
  | { type: "image"; image?: ArticleImage }
  | ({ type: "gloss" } & ArticleGloss)
  | { type: "error"; message: string };

export type ArticleRequest = {
  topic: Topic;
  profile: WritingProfile;
  savedWords?: string[];
  skipUrls?: string[];
  followUpOf?: string;
};

// What the server keeps per article and reader; the reader's copy dates from the read, not the writing.
export type LibraryArticle = {
  id: string;
  article: ArticleText;
  image?: ArticleImage;
  gloss?: ArticleGloss;
  readAt?: string;
  liked?: boolean;
  feel?: "easy" | "hard";
  followUpOf?: string;
};

export type ShelfEntry = {
  id: string;
  topic: Topic;
  title: string;
  teaser: string;
  image?: ArticleImage;
  createdAt: string;
  read: boolean;
};

export type NewestEntry = Omit<ShelfEntry, "read"> & { level: Level; target: TargetLanguage };
