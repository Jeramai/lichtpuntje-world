import { parseReminderRequest, type ReminderRequest } from "../shared/reminder";
import type { UserClient } from "./backend";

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
