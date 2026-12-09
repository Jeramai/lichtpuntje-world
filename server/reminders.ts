import type { PushSubscription } from "@block65/webcrypto-web-push";
import { dueKinds, localClock, parseReminderRequest, type ReminderKind, type ReminderRequest } from "../shared/reminder";
import { asServer, type UserClient } from "./backend";
import { today } from "./daily-limit";
import type { Env } from "./env";
import { type PushNotice, sendPush } from "./push";

const GONE = new Set([404, 410]);
const NOTICES: Record<ReminderKind, PushNotice> = {
  morning: { title: "Lichtpuntje", body: "Klaar voor een nieuw onderwerp?", url: "/", tag: "morning" },
  evening: { title: "Lichtpuntje", body: "Nog even tijd voor een lichtpuntje vandaag?", url: "/", tag: "evening" },
};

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

// One phone can hold rows for two accounts; only the newest row for a subscription is reminded.
export function pickDue(rows: ReminderRow[], now: Date, readToday: Set<string>): DueReminder[] {
  const seen = new Set<string>();
  const due: DueReminder[] = [];
  for (const row of [...rows].sort((a, b) => b.updated_at.localeCompare(a.updated_at))) {
    const endpoint = (row.subscription as { endpoint?: unknown } | null)?.endpoint;
    if (typeof endpoint !== "string" || seen.has(endpoint)) continue;
    seen.add(endpoint);
    const reminder = parseReminderRequest({ subscription: row.subscription, times: row.times, timeZone: row.time_zone });
    if (!reminder) continue;
    if (readToday.has(row.owner_id)) continue;
    const day = localClock(now, reminder.timeZone).day;
    const subscription = { ...reminder.subscription, expirationTime: null };
    for (const kind of dueKinds(reminder, now)) due.push({ ownerId: row.owner_id, kind, day, subscription });
  }
  return due;
}

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

export async function sendDueReminders(env: Env, now: Date) {
  const server = asServer(env);
  await server
    .from("reminder_sends")
    .delete()
    .lt("day", new Date(now.getTime() - TWO_DAYS_MS).toISOString().slice(0, 10));
  const [reminders, usage] = await Promise.all([
    server.from("reminders").select("owner_id, subscription, times, time_zone, updated_at"),
    server.from("usage").select("owner_id").eq("kind", "articles").eq("day", today()).gt("count", 0),
  ]);
  if (reminders.error) throw new Error(`reminders read failed: ${reminders.error.code} ${reminders.error.message}`);
  if (usage.error) throw new Error(`usage read failed: ${usage.error.code} ${usage.error.message}`);
  const readToday = new Set((usage.data as { owner_id: string }[]).map((row) => row.owner_id));
  const results: { kind: ReminderKind; status: number }[] = [];
  for (const due of pickDue(reminders.data as ReminderRow[], now, readToday)) {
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
  const result = await sendPush(env, due.subscription, NOTICES[due.kind]).catch(async (error: unknown) => {
    await server.from("reminder_sends").delete().match({ owner_id: due.ownerId, kind: due.kind, day: due.day });
    throw error;
  });
  console.log("reminder", due.kind, due.ownerId.slice(0, 8), result.status, result.body);
  if (GONE.has(result.status)) await server.from("reminders").delete().eq("subscription->>endpoint", due.subscription.endpoint);
  return result.status;
}
