import { type Grade, State } from "ts-fsrs";
import type { TargetLanguage } from "../../shared/languages";
import { dayKey } from "../../shared/streak";
import { allCards, allWords, cardsDueBy, getCard, putCard, putDay } from "../db";
import { postDay } from "../library/library-api";
import { schedule } from "./scheduler";
import { cardId, type StudyCard } from "./study-card";

const RECALL_AFTER_DAYS = 7;
const TRICKY_DIFFICULTY = 7;

export type CardWord = Pick<StudyCard, "target" | "lemma" | "translation" | "meaning" | "sentence" | "forms" | "kind" | "article">;

const endOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
};

async function newCard(word: CardWord, direction: StudyCard["direction"]) {
  const card: StudyCard = {
    ...word,
    id: cardId(word.target, word.lemma, direction),
    direction,
    fsrs: (await schedule()).newCard({ now: new Date() }),
  };
  await putCard(card);
  return card;
}

export async function addCard(word: CardWord) {
  const read = await getCard(cardId(word.target, word.lemma, "read"));
  if (!read) return void (await newCard(word, "read"));
  if (read.kind || !word.kind) return;
  for (const card of [read, await getCard(cardId(word.target, word.lemma, "recall"))]) {
    if (card) await putCard({ ...card, kind: word.kind, article: word.article, forms: word.forms });
  }
}

// Words saved before practice existed have no card yet.
let savedWordsSynced: Promise<void> | undefined;
const syncSavedWords = () =>
  (savedWordsSynced ??= allWords()
    .then(async (words) => {
      for (const word of words) await addCard(word);
    })
    .catch((error: unknown) => {
      savedWordsSynced = undefined;
      throw error;
    }));

// The device keeps its own copy, so the streak still counts a day learned offline.
export async function markLearnedToday() {
  await putDay(dayKey(new Date()));
  void postDay().catch(() => undefined);
}

export async function rateCard(card: StudyCard, grade: Grade) {
  const { card: fsrs } = (await schedule()).review({ card: card.fsrs, grade, now: new Date() });
  const rated: StudyCard = { ...card, fsrs: { ...fsrs } };
  await putCard(rated);
  await markLearnedToday();
  const known = card.direction === "read" && fsrs.state === State.Review && fsrs.scheduledDays >= RECALL_AFTER_DAYS;
  if (known && !(await getCard(cardId(card.target, card.lemma, "recall")))) await newCard(card, "recall");
  return rated;
}

// Practice follows the language the reader reads now.
export async function dueCards(target: TargetLanguage, limit: number) {
  await syncSavedWords();
  const due = (await cardsDueBy(endOfToday())).filter((c) => c.target === target);
  return due.sort((a, b) => +a.fsrs.dueAt - +b.fsrs.dueAt).slice(0, limit);
}

export async function trickyCards(target: TargetLanguage, limit: number) {
  await syncSavedWords();
  return (await allCards())
    .filter((c) => c.target === target && (c.fsrs.lapses > 0 || c.fsrs.difficulty >= TRICKY_DIFFICULTY))
    .sort((a, b) => b.fsrs.difficulty - a.fsrs.difficulty)
    .slice(0, limit);
}

export async function dueLemmas(target: TargetLanguage, limit: number) {
  return [...new Set((await dueCards(target, Number.POSITIVE_INFINITY)).map((c) => c.lemma))].slice(0, limit);
}
