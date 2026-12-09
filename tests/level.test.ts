import { describe, expect, test } from "bun:test";
import type { Level } from "../shared/article";
import { type Feel, nudgedLevel } from "../shared/level";

const vote = (day: number, feel: Feel | undefined, level: Level = "B2") => ({
  createdAt: `2026-12-0${day}T08:00:00.000Z`,
  feel,
  profile: { level },
});

describe("nudgedLevel", () => {
  test("moves up after three votes for too easy", () => {
    expect(nudgedLevel("B2", [vote(1, "easy"), vote(2, "easy"), vote(3, "easy")])).toBe("C1");
  });

  test("moves down after three votes for too hard", () => {
    expect(nudgedLevel("B2", [vote(1, "hard"), vote(2, "hard"), vote(3, "hard")])).toBe("B1");
  });

  test("waits while the last three votes disagree", () => {
    expect(nudgedLevel("B2", [vote(1, "easy"), vote(2, "hard"), vote(3, "easy")])).toBeUndefined();
  });

  test("counts only the newest votes", () => {
    expect(nudgedLevel("B2", [vote(1, "hard"), vote(2, "easy"), vote(3, "easy"), vote(4, "easy")])).toBe("C1");
  });

  test("skips articles without a vote", () => {
    expect(nudgedLevel("B2", [vote(1, "easy"), vote(2, undefined), vote(3, "easy"), vote(4, "easy")])).toBe("C1");
  });

  test("ignores votes from an earlier level", () => {
    expect(nudgedLevel("C1", [vote(1, "easy"), vote(2, "easy"), vote(3, "easy")])).toBeUndefined();
  });

  test("starts a fresh tally when the level comes back", () => {
    const upAndDown = [
      vote(1, "easy"),
      vote(2, "easy"),
      vote(3, "easy"),
      vote(4, "hard", "C1"),
      vote(5, "hard", "C1"),
      vote(6, "hard", "C1"),
    ];
    expect(nudgedLevel("B2", [...upAndDown, vote(7, "easy")])).toBeUndefined();
  });

  test("stays inside the levels", () => {
    expect(nudgedLevel("C1", [vote(1, "easy", "C1"), vote(2, "easy", "C1"), vote(3, "easy", "C1")])).toBeUndefined();
    expect(nudgedLevel("A1", [vote(1, "hard", "A1"), vote(2, "hard", "A1"), vote(3, "hard", "A1")])).toBeUndefined();
  });
});
