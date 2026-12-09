import { type DBSchema, deleteDB, type IDBPDatabase, type IDBPTransaction, openDB, type StoreNames } from "idb";
import type { Article, WordFacts } from "../shared/article";
import type { TargetLanguage } from "../shared/languages";
import type { Feel } from "../shared/level";
import { cardId, type StudyCard } from "./practice/study-card";

export type StoredArticle = Article & { id: string; complete: boolean; liked?: boolean; feel?: Feel; followUpOf?: string };

export type SavedWord = {
  target: TargetLanguage;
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
  words: { key: [TargetLanguage, string]; value: SavedWord };
  cards: { key: string; value: StudyCard; indexes: { word: [TargetLanguage, string]; due: Date } };
  days: { key: string; value: { day: string } };
}

const NAME = "lichtpuntje";

const db = openDB<Schema>(NAME, 3, {
  async upgrade(database, oldVersion, _newVersion, tx) {
    if (oldVersion < 1) database.createObjectStore("articles", { keyPath: "id" }).createIndex("createdAt", "createdAt");
    if (oldVersion < 2) database.createObjectStore("days", { keyPath: "day" });
    if (oldVersion < 3) await keyWordsByLanguage(database, tx);
  },
});

// Before version 3 every word was Dutch and keyed by its lemma alone.
async function keyWordsByLanguage(database: IDBPDatabase<Schema>, tx: IDBPTransaction<Schema, StoreNames<Schema>[], "versionchange">) {
  const names = [...database.objectStoreNames];
  const words = names.includes("words") ? await tx.objectStore("words").getAll() : [];
  const cards = names.includes("cards") ? await tx.objectStore("cards").getAll() : [];
  if (names.includes("words")) database.deleteObjectStore("words");
  if (names.includes("cards")) database.deleteObjectStore("cards");
  const wordStore = database.createObjectStore("words", { keyPath: ["target", "lemma"] });
  const cardStore = database.createObjectStore("cards", { keyPath: "id" });
  cardStore.createIndex("word", ["target", "lemma"]);
  cardStore.createIndex("due", "fsrs.dueAt");
  for (const word of words) await wordStore.put({ ...word, target: "nl" });
  for (const card of cards) await cardStore.put({ ...card, target: "nl", id: cardId("nl", card.lemma, card.direction) });
}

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
export const deleteWord = async (target: TargetLanguage, lemma: string) => (await db).delete("words", [target, lemma]);

export const getCard = async (id: string) => (await db).get("cards", id);
export const putCard = async (card: StudyCard) => (await db).put("cards", card);
export const allCards = async () => (await db).getAll("cards");
export const cardsDueBy = async (date: Date) => (await db).getAllFromIndex("cards", "due", IDBKeyRange.upperBound(date));
export async function deleteCardsOf(target: TargetLanguage, lemma: string) {
  const store = (await db).transaction("cards", "readwrite").store;
  for (const key of await store.index("word").getAllKeys([target, lemma])) await store.delete(key);
}

export const putDay = async (day: string) => (await db).put("days", { day });
export const allDays = async () => (await db).getAllKeys("days");

export function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}
