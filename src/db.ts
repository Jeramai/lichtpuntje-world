import { type DBSchema, deleteDB, openDB } from "idb";
import type { Article, WordFacts } from "../shared/article";
import { laterCard } from "../shared/backup";
import type { Feel } from "../shared/level";
import type { StudyCard } from "./practice/study-card";

export type StoredArticle = Article & { id: string; complete: boolean; liked?: boolean; feel?: Feel; followUpOf?: string };

export type SavedWord = {
  lemma: string;
  translation: string;
  meaning: string;
  sentence: string;
  articleId: string;
  savedAt: string;
  forms?: string[];
} & WordFacts;

interface Schema extends DBSchema {
  articles: { key: string; value: StoredArticle; indexes: { createdAt: string } };
  words: { key: string; value: SavedWord };
  cards: { key: string; value: StudyCard; indexes: { lemma: string; due: Date } };
  days: { key: string; value: { day: string } };
}

const NAME = "lichtpuntje";

const db = openDB<Schema>(NAME, 2, {
  upgrade(database, oldVersion) {
    if (oldVersion < 1) {
      database.createObjectStore("articles", { keyPath: "id" }).createIndex("createdAt", "createdAt");
      database.createObjectStore("words", { keyPath: "lemma" });
    }
    if (oldVersion < 2) {
      const cards = database.createObjectStore("cards", { keyPath: "id" });
      cards.createIndex("lemma", "lemma");
      cards.createIndex("due", "fsrs.dueAt");
      database.createObjectStore("days", { keyPath: "day" });
    }
  },
});

export async function eraseEverything() {
  (await db).close();
  await deleteDB(NAME);
}

export const putArticle = async (article: StoredArticle) => (await db).put("articles", article);
export const getArticle = async (id: string) => (await db).get("articles", id);
export const articlesSince = async (iso: string) => (await db).getAllFromIndex("articles", "createdAt", IDBKeyRange.lowerBound(iso));
export const allArticles = async () => (await (await db).getAllFromIndex("articles", "createdAt")).reverse();

export const allWords = async () => (await db).getAll("words");
export const putWord = async (word: SavedWord) => (await db).put("words", word);
export const deleteWord = async (lemma: string) => (await db).delete("words", lemma);

export const getCard = async (id: string) => (await db).get("cards", id);
export const putCard = async (card: StudyCard) => (await db).put("cards", card);
export const allCards = async () => (await db).getAll("cards");
export const cardsDueBy = async (date: Date) => (await db).getAllFromIndex("cards", "due", IDBKeyRange.upperBound(date));
export async function deleteCardsOf(lemma: string) {
  const store = (await db).transaction("cards", "readwrite").store;
  for (const key of await store.index("lemma").getAllKeys(lemma)) await store.delete(key);
}

export const putDay = async (day: string) => (await db).put("days", { day });
export const allDays = async () => (await db).getAllKeys("days");

const STORES = ["articles", "words", "cards", "days"] as const;

export async function readEverything() {
  const tx = (await db).transaction(STORES);
  const [articles, words, cards, days] = await Promise.all([
    tx.objectStore("articles").getAll(),
    tx.objectStore("words").getAll(),
    tx.objectStore("cards").getAll(),
    tx.objectStore("days").getAllKeys(),
  ]);
  return { articles, words, cards, days };
}

type Everything = Awaited<ReturnType<typeof readEverything>>;

export async function mergeEverything(data: Everything) {
  const tx = (await db).transaction(STORES, "readwrite");
  const articles = tx.objectStore("articles");
  for (const article of data.articles) {
    if (!(await articles.getKey(article.id))) await articles.put(article);
  }
  const words = tx.objectStore("words");
  for (const word of data.words) {
    if (!(await words.getKey(word.lemma))) await words.put(word);
  }
  const cards = tx.objectStore("cards");
  for (const card of data.cards) {
    const stored = await cards.get(card.id);
    if (!stored || laterCard(stored, card) === card) await cards.put(card);
  }
  const days = tx.objectStore("days");
  for (const day of data.days) await days.put({ day });
  await tx.done;
}

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}
