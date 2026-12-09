import { parseProfileWithTopics } from "./profile";

const APP = "lichtpuntje";
const VERSION = 1;
const CARD_DATES = ["dueAt", "lastReviewAt"] as const;

type Card = { id: string; fsrs: { reps: number; dueAt: Date; lastReviewAt?: Date | null } };

type Profile = NonNullable<ReturnType<typeof parseProfileWithTopics>>;

export type Backup<Article, Word, StudyCard extends Card> = {
  app: typeof APP;
  version: typeof VERSION;
  exportedAt: string;
  profile: Profile;
  articles: Article[];
  words: Word[];
  cards: StudyCard[];
  days: string[];
};

export function makeBackup<A, W, C extends Card>(data: Omit<Backup<A, W, C>, "app" | "version" | "exportedAt">, now: Date) {
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: now.toISOString(), ...data });
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const listOf = (value: unknown, ...keys: string[]) =>
  Array.isArray(value) && value.every((item) => isRecord(item) && keys.every((key) => typeof item[key] === "string"));

function reviveCard(card: Record<string, unknown>) {
  if (!isRecord(card.fsrs)) return null;
  const fsrs: Record<string, unknown> = { ...card.fsrs };
  for (const key of CARD_DATES) {
    if (typeof fsrs[key] === "string") fsrs[key] = new Date(fsrs[key]);
  }
  if (!(fsrs.dueAt instanceof Date) || Number.isNaN(fsrs.dueAt.getTime()) || typeof fsrs.reps !== "number") return null;
  return { ...card, fsrs };
}

export function readBackup<A, W, C extends Card>(text: string): Backup<A, W, C> | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.app !== APP || data.version !== VERSION) return null;
  const profile = parseProfileWithTopics(data.profile);
  const { articles, words, cards, days } = data;
  if (!profile || !listOf(articles, "id", "createdAt") || !listOf(words, "lemma") || !listOf(cards, "id")) return null;
  if (!Array.isArray(days) || !days.every((day) => typeof day === "string")) return null;
  const revived = (cards as Record<string, unknown>[]).map(reviveCard);
  if (revived.some((card) => card === null)) return null;
  return { ...data, profile, cards: revived } as unknown as Backup<A, W, C>;
}

// The card with more reviews keeps its schedule, so an old backup never undoes newer practice.
export function laterCard<C extends Card>(stored: C, incoming: C) {
  if (incoming.fsrs.reps !== stored.fsrs.reps) return incoming.fsrs.reps > stored.fsrs.reps ? incoming : stored;
  const time = (card: C) => card.fsrs.lastReviewAt?.getTime() ?? 0;
  return time(incoming) > time(stored) ? incoming : stored;
}
