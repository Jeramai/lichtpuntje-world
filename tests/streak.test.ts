import { describe, expect, test } from "bun:test";
import { dayKey, streakOf, weekOf } from "../shared/streak";

const days = (...keys: string[]) => new Set(keys);
const thursday = new Date(2026, 11, 3);

describe("streakOf", () => {
  test("no learned days is zero", () => {
    expect(streakOf(days(), thursday)).toBe(0);
  });

  test("counts consecutive days up to today", () => {
    expect(streakOf(days("2026-12-01", "2026-12-02", "2026-12-03"), thursday)).toBe(3);
  });

  test("today not learned yet keeps yesterday's streak", () => {
    expect(streakOf(days("2026-12-01", "2026-12-02"), thursday)).toBe(2);
  });

  test("one missed day in a week is frozen", () => {
    expect(streakOf(days("2026-11-30", "2026-12-02", "2026-12-03"), thursday)).toBe(3);
  });

  test("a second missed day in the same week ends the streak", () => {
    expect(streakOf(days("2026-11-30", "2026-12-03"), thursday)).toBe(1);
  });

  test("each week has its own freeze", () => {
    expect(streakOf(days("2026-11-26", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-02", "2026-12-03"), thursday)).toBe(6);
  });

  test("two missed days before today break the streak", () => {
    expect(streakOf(days("2026-11-30"), thursday)).toBe(0);
  });

  test("dayKey uses the local calendar date", () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("weekOf", () => {
  const states = (learned: Set<string>) => weekOf(learned, thursday).map((d) => d.state);

  test("runs Monday to Sunday and marks today", () => {
    const week = weekOf(days(), thursday);
    expect(week.map((d) => d.key)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
    expect(week.findIndex((d) => d.today)).toBe(3);
  });

  test("a missed day between learned days is frozen", () => {
    expect(states(days("2026-11-30", "2026-12-01", "2026-12-03"))).toEqual([
      "learned",
      "learned",
      "frozen",
      "learned",
      "open",
      "open",
      "open",
    ]);
  });

  test("a missed day after another missed day is not frozen", () => {
    expect(states(days("2026-11-25", "2026-11-30"))).toEqual(["learned", "open", "open", "open", "open", "open", "open"]);
  });

  test("days before the first learned day are not frozen", () => {
    expect(states(days("2026-12-02"))).toEqual(["open", "open", "learned", "open", "open", "open", "open"]);
  });

  test("today not learned yet is not frozen", () => {
    expect(states(days("2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"))).toEqual([
      "learned",
      "learned",
      "learned",
      "open",
      "open",
      "open",
      "open",
    ]);
  });
});
