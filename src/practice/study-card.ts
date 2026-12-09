import type { WordFacts } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";
import type { FsrsCard } from "./scheduler";

export type Direction = "read" | "recall";

export type StudyCard = {
  id: string;
  target: TargetLanguage;
  lemma: string;
  direction: Direction;
  translation: string;
  meaning: string;
  sentence: string;
  forms?: string[];
  fsrs: FsrsCard;
} & WordFacts;

export const cardId = (target: TargetLanguage, lemma: string, direction: Direction) => `${direction}:${target}:${lemma}`;
