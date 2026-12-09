import { describe, expect, test } from "bun:test";
import { dayOf } from "../server/daily-limit";

const LATE_EVENING_UTC = new Date("2026-12-09T23:30:00Z");

describe("dayOf", () => {
  test("counts on the reader's own day", () => {
    expect(dayOf("America/New_York", LATE_EVENING_UTC)).toBe("2026-12-09");
    expect(dayOf("Asia/Tokyo", LATE_EVENING_UTC)).toBe("2026-12-10");
  });

  test("falls back to the Amsterdam day without a valid zone", () => {
    expect(dayOf(undefined, LATE_EVENING_UTC)).toBe("2026-12-10");
    expect(dayOf("Not/AZone", LATE_EVENING_UTC)).toBe("2026-12-10");
  });
});
