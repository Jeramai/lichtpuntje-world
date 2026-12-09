import { type Level, LEVELS } from "./article";

export type Feel = "easy" | "hard";

const VOTES_TO_MOVE = 3;

type VotedArticle = { createdAt: string; feel?: Feel; profile: { level: Level } };

// Only the newest run of votes at the current level counts, so returning to a level starts a fresh tally.
export function nudgedLevel(level: Level, articles: readonly VotedArticle[]): Level | undefined {
  const voted = articles.filter((article) => article.feel).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const otherLevel = voted.findIndex((article) => article.profile.level !== level);
  const last = voted
    .slice(0, otherLevel === -1 ? voted.length : otherLevel)
    .slice(0, VOTES_TO_MOVE)
    .map((article) => article.feel);
  if (last.length < VOTES_TO_MOVE || new Set(last).size > 1) return undefined;
  const step = last[0] === "easy" ? 1 : -1;
  return LEVELS[LEVELS.indexOf(level) + step];
}
