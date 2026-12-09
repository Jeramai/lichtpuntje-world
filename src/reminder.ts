import { isOneOf } from "../shared/is-one-of";
import { REMINDER_KINDS, REMINDER_TIMES, type ReminderKind, type ReminderTime, type ReminderTimes } from "../shared/reminder";
import { api } from "./api";
import { currentSubscription, pushSupport, subscribe } from "./push";

const KEYS: Record<ReminderKind, string> = { morning: "lichtpuntje.reminder", evening: "lichtpuntje.evening" };

export type ReminderChoice = ReminderTime | "off";

export const loadReminder = (kind: ReminderKind): ReminderChoice => {
  const stored = localStorage.getItem(KEYS[kind]);
  return isOneOf<ReminderTime>(REMINDER_TIMES[kind], stored) ? stored : "off";
};

function chosenTimes(): ReminderTimes {
  const times: ReminderTimes = {};
  for (const kind of REMINDER_KINDS) {
    const choice = loadReminder(kind);
    if (choice !== "off") times[kind] = choice;
  }
  return times;
}

async function register(subscription: PushSubscription, times: ReminderTimes) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const res = await api("/api/reminder", {
    method: "PUT",
    body: JSON.stringify({ subscription: subscription.toJSON(), times, timeZone }),
  });
  if (!res.ok) throw new Error(`Reminder not saved: ${res.status}`);
}

export async function chooseReminder(kind: ReminderKind, choice: ReminderChoice) {
  if (choice !== "off") {
    await register(await subscribe(), { ...chosenTimes(), [kind]: choice });
    localStorage.setItem(KEYS[kind], choice);
    return;
  }
  localStorage.setItem(KEYS[kind], choice);
  const times = chosenTimes();
  if (Object.keys(times).length === 0) {
    void api("/api/reminder", { method: "DELETE" }).catch(() => undefined);
    return;
  }
  // The other message stays; refreshReminder retries on the next start if this fails.
  void currentSubscription()
    .then((subscription) => subscription && register(subscription, times))
    .catch(() => undefined);
}

// Re-sends the subscription on start, as the browser can drop or replace it and a new invite gives a new device id.
export async function refreshReminder() {
  const times = chosenTimes();
  if (Object.keys(times).length === 0 || pushSupport() !== "ok" || Notification.permission !== "granted") return;
  await register((await currentSubscription()) ?? (await subscribe()), times);
}
