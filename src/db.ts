import { type DBSchema, deleteDB, openDB } from "idb";
import type { Article, WordFacts } from "../shared/article";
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

// Articles and days come back from the server, so the next account on this device starts without them.
export async function forgetAccount() {
  const tx = (await db).transaction(["articles", "days"], "readwrite");
  await Promise.all([tx.objectStore("articles").clear(), tx.objectStore("days").clear(), tx.done]);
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

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}
