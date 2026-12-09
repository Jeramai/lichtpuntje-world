import { describe, expect, test } from "bun:test";
import { dueKinds, isDue, isTimeZone, localClock, parseReminderRequest } from "../shared/reminder";

const AMSTERDAM = "Europe/Amsterdam";

describe("isDue", () => {
  test("fires in the 15-minute slot that starts at the chosen time", () => {
    expect(isDue("08:00", AMSTERDAM, new Date("2026-12-04T07:00:00Z"))).toBe(true);
    expect(isDue("08:00", AMSTERDAM, new Date("2026-12-04T07:14:59Z"))).toBe(true);
  });

  test("does not fire in the slot before or after", () => {
    expect(isDue("08:00", AMSTERDAM, new Date("2026-12-04T06:45:00Z"))).toBe(false);
    expect(isDue("08:00", AMSTERDAM, new Date("2026-12-04T07:15:00Z"))).toBe(false);
  });

  test("follows summer time in the reader's time zone", () => {
    expect(isDue("08:00", AMSTERDAM, new Date("2026-07-01T06:00:00Z"))).toBe(true);
  });

  test("uses the reader's own time zone", () => {
    expect(isDue("07:30", "America/New_York", new Date("2026-12-04T12:30:00Z"))).toBe(true);
  });
});

describe("localClock", () => {
  test("gives the local date, which can differ from the UTC date", () => {
    expect(localClock(new Date("2026-12-04T23:30:00Z"), AMSTERDAM)).toEqual({ day: "2026-12-05", minutes: 30 });
  });
});

describe("isTimeZone", () => {
  test("accepts IANA zones and refuses anything else", () => {
    expect(isTimeZone(AMSTERDAM)).toBe(true);
    expect(isTimeZone("Mars/Base")).toBe(false);
    expect(isTimeZone(42)).toBe(false);
  });
});

describe("parseReminderRequest", () => {
  const subscription = { endpoint: "https://push.example/abc", keys: { p256dh: "key", auth: "secret" } };

  test("keeps a morning and an evening time", () => {
    expect(parseReminderRequest({ subscription, times: { morning: "07:30", evening: "20:00" }, timeZone: AMSTERDAM })?.times).toEqual({
      morning: "07:30",
      evening: "20:00",
    });
  });

  test("reads the morning time of a record from before the evening message", () => {
    expect(parseReminderRequest({ subscription, time: "08:00", timeZone: AMSTERDAM })?.times).toEqual({ morning: "08:00" });
  });

  test("refuses a time from the other part of the day", () => {
    expect(parseReminderRequest({ subscription, times: { evening: "07:00" }, timeZone: AMSTERDAM })).toBeNull();
  });

  test("refuses a reminder without any time", () => {
    expect(parseReminderRequest({ subscription, times: {}, timeZone: AMSTERDAM })).toBeNull();
  });

  test("refuses a subscription that is not https", () => {
    expect(
      parseReminderRequest({
        subscription: { ...subscription, endpoint: "http://push.example" },
        times: { morning: "07:00" },
        timeZone: AMSTERDAM,
      }),
    ).toBeNull();
  });
});

describe("dueKinds", () => {
  const reminder = { times: { morning: "07:30", evening: "20:00" } as const, timeZone: AMSTERDAM };

  test("picks the evening message in its slot", () => {
    expect(dueKinds(reminder, new Date("2026-12-05T19:10:00Z"))).toEqual(["evening"]);
  });

  test("picks the morning message in its slot", () => {
    expect(dueKinds(reminder, new Date("2026-12-05T06:30:00Z"))).toEqual(["morning"]);
  });

  test("picks nothing outside both slots", () => {
    expect(dueKinds(reminder, new Date("2026-12-05T12:00:00Z"))).toEqual([]);
  });

  test("skips a message that is off", () => {
    expect(dueKinds({ times: { morning: "07:30" }, timeZone: AMSTERDAM }, new Date("2026-12-05T19:00:00Z"))).toEqual([]);
  });
});
