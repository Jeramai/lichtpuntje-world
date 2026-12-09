import { describe, expect, test } from "bun:test";
import { TOPICS } from "../shared/article";
import { type LikedArticle, nextFollowUp, surprisePool } from "../shared/likes";

const article = (id: string, day: number, extra: Partial<LikedArticle> = {}): LikedArticle => ({
  id,
  topic: "music",
  createdAt: `2026-12-0${day}T08:00:00.000Z`,
  ...extra,
});
const idea = { subject: "Octopus", idea: "How octopuses see colour" };

describe("surprisePool", () => {
  test("adds the topic of each liked article to the favourites", () => {
    const pool = surprisePool(["food"], [article("a", 1, { liked: true, topic: "animals" }), article("b", 2, { topic: "plants" })]);
    expect(pool).toEqual(["food", "animals"]);
  });

  test("uses every topic when there are no favourites and no likes", () => {
    expect(surprisePool([], [])).toEqual(TOPICS);
  });
});

describe("nextFollowUp", () => {
  test("offers the idea of the newest liked article", () => {
    const articles = [article("old", 1, { liked: true, followUp: idea }), article("new", 2, { liked: true, followUp: idea })];
    expect(nextFollowUp(articles)?.id).toBe("new");
  });

  test("skips an idea that was already read", () => {
    const articles = [
      article("old", 1, { liked: true, followUp: idea }),
      article("new", 2, { liked: true, followUp: idea }),
      article("read", 3, { followUpOf: "new" }),
    ];
    expect(nextFollowUp(articles)?.id).toBe("old");
  });

  test("ignores articles that are not liked or have no idea", () => {
    expect(nextFollowUp([article("a", 1, { followUp: idea }), article("b", 2, { liked: true })])).toBeUndefined();
  });
});
