import { describe, expect, test } from "bun:test";
import { pickDue, type ReminderRow } from "../server/reminders";

const subscription = (endpoint: string) => ({ endpoint, keys: { p256dh: "p", auth: "a" } });
const row = (owner: string, endpoint: string, updated: string, times: object = { morning: "07:00" }): ReminderRow => ({
  owner_id: owner,
  subscription: subscription(endpoint),
  times,
  time_zone: "Europe/Amsterdam",
  updated_at: updated,
});
const SEVEN_AMSTERDAM = new Date("2026-12-09T06:05:00Z");

describe("pickDue", () => {
  test("returns a reminder whose slot is due, with the local day", () => {
    const due = pickDue([row("a", "https://push.example/1", "2026-12-01")], SEVEN_AMSTERDAM, new Set());
    expect(due).toEqual([
      {
        ownerId: "a",
        kind: "morning",
        day: "2026-12-09",
        subscription: { ...subscription("https://push.example/1"), expirationTime: null },
      },
    ]);
  });

  test("skips a reader who already read today", () => {
    expect(pickDue([row("a", "https://push.example/1", "2026-12-01")], SEVEN_AMSTERDAM, new Set(["a"]))).toEqual([]);
  });

  test("reminds only the newest account on one subscription", () => {
    const rows = [row("old", "https://push.example/1", "2026-12-01"), row("new", "https://push.example/1", "2026-12-08")];
    expect(pickDue(rows, SEVEN_AMSTERDAM, new Set()).map((d) => d.ownerId)).toEqual(["new"]);
  });

  test("ignores a slot that is not due and a row that does not parse", () => {
    const rows = [row("a", "https://push.example/1", "2026-12-01", { evening: "20:00" }), { ...row("b", "http://bad", "2026-12-01") }];
    expect(pickDue(rows, SEVEN_AMSTERDAM, new Set())).toEqual([]);
  });
});
