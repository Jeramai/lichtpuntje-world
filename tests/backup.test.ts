import { describe, expect, test } from "bun:test";
import { laterCard, makeBackup, readBackup } from "../shared/backup";
import type { Topic, WritingProfile } from "../shared/article";

const card = (reps: number, lastReviewAt?: string) => ({
  id: "read:lopen",
  fsrs: { reps, dueAt: new Date("2026-12-05T08:00:00Z"), lastReviewAt: lastReviewAt ? new Date(lastReviewAt) : undefined },
});
const data = {
  profile: { target: "nl", native: "en", level: "B2", style: "relaxed", length: "medium", topics: ["music"] } satisfies WritingProfile & {
    topics: Topic[];
  },
  articles: [{ id: "a1", title: "Hallo", createdAt: "2026-12-04T08:00:00.000Z" }],
  words: [{ lemma: "lopen" }],
  cards: [card(2, "2026-12-04T10:00:00Z")],
  days: ["2026-12-04"],
};
const text = makeBackup(data, new Date("2026-12-04T12:00:00Z"));

describe("readBackup", () => {
  test("reads back what makeBackup wrote, with card dates as dates", () => {
    const backup = readBackup(text);
    expect(backup?.articles).toEqual(data.articles);
    expect(backup?.days).toEqual(data.days);
    expect(backup?.exportedAt).toBe("2026-12-04T12:00:00.000Z");
    expect(backup?.cards[0]?.fsrs.dueAt).toBeInstanceOf(Date);
    expect(backup?.cards[0]?.fsrs.lastReviewAt).toEqual(new Date("2026-12-04T10:00:00Z"));
  });

  test("refuses text that is not JSON", () => {
    expect(readBackup("not json")).toBeNull();
  });

  test("refuses a file from another app or version", () => {
    expect(readBackup(JSON.stringify({ ...JSON.parse(text), app: "other" }))).toBeNull();
    expect(readBackup(JSON.stringify({ ...JSON.parse(text), version: 2 }))).toBeNull();
  });

  test("refuses a profile the app cannot read", () => {
    expect(readBackup(JSON.stringify({ ...JSON.parse(text), profile: {} }))).toBeNull();
    expect(readBackup(JSON.stringify({ ...JSON.parse(text), profile: { ...data.profile, topics: ["cars"] } }))).toBeNull();
  });

  test("keeps the app language and drops one the app has no text for", () => {
    const withUi = (ui: string) => readBackup(JSON.stringify({ ...JSON.parse(text), profile: { ...data.profile, ui } }))?.profile;
    expect(withUi("en")?.ui).toBe("en");
    expect(withUi("de")).not.toHaveProperty("ui");
  });

  test("refuses an article without a creation date", () => {
    expect(readBackup(JSON.stringify({ ...JSON.parse(text), articles: [{ id: "a1" }] }))).toBeNull();
  });

  test("refuses records without their key", () => {
    expect(readBackup(JSON.stringify({ ...JSON.parse(text), words: [{ translation: "walk" }] }))).toBeNull();
  });

  test("refuses a card without a valid due date", () => {
    const broken = { ...JSON.parse(text), cards: [{ id: "read:lopen", fsrs: { reps: 1, dueAt: "soon" } }] };
    expect(readBackup(JSON.stringify(broken))).toBeNull();
  });
});

describe("laterCard", () => {
  test("keeps the card with more reviews", () => {
    expect(laterCard(card(5), card(2)).fsrs.reps).toBe(5);
    expect(laterCard(card(2), card(5)).fsrs.reps).toBe(5);
  });

  test("with equal reviews keeps the later review", () => {
    const older = card(3, "2026-12-01T10:00:00Z");
    const newer = card(3, "2026-12-03T10:00:00Z");
    expect(laterCard(older, newer)).toBe(newer);
    expect(laterCard(newer, older)).toBe(newer);
  });
});
