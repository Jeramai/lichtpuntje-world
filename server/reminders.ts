import type { PushSubscription } from "@block65/webcrypto-web-push";
import { isOneOf } from "../shared/is-one-of";
import { TARGET_LANGUAGES, type TargetLanguage } from "../shared/languages";
import { dueKinds, localClock, parseReminderRequest, type ReminderKind, type ReminderRequest } from "../shared/reminder";
import { asServer, type UserClient } from "./backend";
import type { Env } from "./env";
import { type PushNotice, sendPush } from "./push";

const GONE = new Set([404, 410]);
const NOTICES: Record<TargetLanguage, Record<ReminderKind, PushNotice>> = {
  nl: {
    morning: { title: "Lichtpuntje", body: "Klaar voor een nieuw onderwerp?", url: "/", tag: "morning" },
    evening: { title: "Lichtpuntje", body: "Nog even tijd voor een lichtpuntje vandaag?", url: "/", tag: "evening" },
  },
  es: {
    morning: { title: "Lichtpuntje", body: "¿Listo para un tema nuevo?", url: "/", tag: "morning" },
    evening: { title: "Lichtpuntje", body: "¿Te queda tiempo para un rayo de luz hoy?", url: "/", tag: "evening" },
  },
};

// A reminder speaks the language of the reader's newest read article.
async function readingLanguage(env: Env, ownerId: string): Promise<TargetLanguage> {
  const { data, error } = await asServer(env)
    .from("reads")
    .select("articles(target)")
    .eq("owner_id", ownerId)
    .order("read_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) console.error("reading language read failed", error.code, error.message);
  // The client has no schema types, so the embedded row needs a cast.
  const target = (data as unknown as { articles: { target: string } | null } | null)?.articles?.target;
  return isOneOf(TARGET_LANGUAGES, target) ? target : "nl";
}

export const parseReminder = (body: unknown): ReminderRequest | null => parseReminderRequest(body);

export async function saveReminder(backend: UserClient, reminder: ReminderRequest) {
  const row = {
    subscription: reminder.subscription,
    times: reminder.times,
    time_zone: reminder.timeZone,
    updated_at: new Date().toISOString(),
  };
  const { error } = await backend.from("reminders").upsert(row, { onConflict: "owner_id" });
  if (error) throw new Error(`reminder save failed: ${error.code} ${error.message}`);
}

export async function deleteReminder(backend: UserClient, userId: string) {
  const { error } = await backend.from("reminders").delete().eq("owner_id", userId);
  if (error) throw new Error(`reminder delete failed: ${error.code} ${error.message}`);
}

export type ReminderRow = { owner_id: string; subscription: unknown; times: unknown; time_zone: unknown; updated_at: string };
export type DueReminder = { ownerId: string; kind: ReminderKind; day: string; subscription: PushSubscription };

export const readKey = (ownerId: string, day: string) => `${ownerId}/${day}`;

// One phone can hold rows for two accounts; only the newest row for a subscription is reminded.
export function pickDue(rows: ReminderRow[], now: Date, read: Set<string>): DueReminder[] {
  const seen = new Set<string>();
  const due: DueReminder[] = [];
  for (const row of [...rows].sort((a, b) => b.updated_at.localeCompare(a.updated_at))) {
    const endpoint = (row.subscription as { endpoint?: unknown } | null)?.endpoint;
    if (typeof endpoint !== "string" || seen.has(endpoint)) continue;
    seen.add(endpoint);
    const reminder = parseReminderRequest({ subscription: row.subscription, times: row.times, timeZone: row.time_zone });
    if (!reminder) continue;
    const day = localClock(now, reminder.timeZone).day;
    if (read.has(readKey(row.owner_id, day))) continue;
    const subscription = { ...reminder.subscription, expirationTime: null };
    for (const kind of dueKinds(reminder, now)) due.push({ ownerId: row.owner_id, kind, day, subscription });
  }
  return due;
}

const HOUR_MS = 60 * 60 * 1000;
const TWO_DAYS_MS = 48 * HOUR_MS;
const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export async function sendDueReminders(env: Env, now: Date) {
  const server = asServer(env);
  await server
    .from("reminder_sends")
    .delete()
    .lt("day", utcDay(now.getTime() - TWO_DAYS_MS));
  const [reminders, learned] = await Promise.all([
    server.from("reminders").select("owner_id, subscription, times, time_zone, updated_at"),
    server
      .from("learned_days")
      .select("owner_id, day")
      .gte("day", utcDay(now.getTime() - 12 * HOUR_MS))
      .lte("day", utcDay(now.getTime() + 14 * HOUR_MS)),
  ]);
  if (reminders.error) throw new Error(`reminders read failed: ${reminders.error.code} ${reminders.error.message}`);
  if (learned.error) throw new Error(`learned days read failed: ${learned.error.code} ${learned.error.message}`);
  const read = new Set((learned.data as { owner_id: string; day: string }[]).map((row) => readKey(row.owner_id, row.day)));
  const results: { kind: ReminderKind; status: number }[] = [];
  for (const due of pickDue(reminders.data as ReminderRow[], now, read)) {
    const status = await remind(env, due).catch((error: unknown) => {
      console.error("reminder failed", error);
      return 0;
    });
    if (status) results.push({ kind: due.kind, status });
  }
  return results;
}

// Claims the send first, so a second cron run in the same slot sends nothing; a failed push frees the claim.
async function remind(env: Env, due: DueReminder) {
  const server = asServer(env);
  const claim = await server
    .from("reminder_sends")
    .upsert({ owner_id: due.ownerId, kind: due.kind, day: due.day }, { onConflict: "owner_id,kind,day", ignoreDuplicates: true })
    .select("owner_id");
  if (claim.error) throw new Error(`reminder claim failed: ${claim.error.code} ${claim.error.message}`);
  if (!claim.data?.length) return 0;
  const notice = NOTICES[await readingLanguage(env, due.ownerId)][due.kind];
  const result = await sendPush(env, due.subscription, notice).catch(async (error: unknown) => {
    await server.from("reminder_sends").delete().match({ owner_id: due.ownerId, kind: due.kind, day: due.day });
    throw error;
  });
  console.log("reminder", due.kind, due.ownerId.slice(0, 8), result.status, result.body);
  if (GONE.has(result.status)) await server.from("reminders").delete().eq("subscription->>endpoint", due.subscription.endpoint);
  return result.status;
}
