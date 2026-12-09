import { isOneOf } from "./is-one-of";

export const REMINDER_KINDS = ["morning", "evening"] as const;
export type ReminderKind = (typeof REMINDER_KINDS)[number];

export const REMINDER_TIMES = {
  morning: ["07:00", "07:30", "08:00", "08:30", "09:00", "09:30"],
  evening: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30"],
} as const satisfies Record<ReminderKind, readonly string[]>;
export type ReminderTime = (typeof REMINDER_TIMES)[ReminderKind][number];
export type ReminderTimes = Partial<Record<ReminderKind, ReminderTime>>;

const SLOT_MINUTES = 15;

export type ReminderRequest = {
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  times: ReminderTimes;
  timeZone: string;
};

// Records and apps from before the evening message send `time` for the morning.
export function parseReminderRequest(body: unknown): ReminderRequest | null {
  if (typeof body !== "object" || body === null) return null;
  const { subscription, times, time, timeZone } = body as Partial<ReminderRequest> & { time?: unknown };
  const keys = subscription?.keys;
  if (!subscription?.endpoint?.startsWith("https://") || !keys?.p256dh || !keys.auth || !isTimeZone(timeZone)) return null;
  const asked: Partial<Record<ReminderKind, unknown>> = times ?? { morning: time };
  const valid: ReminderTimes = {};
  for (const kind of REMINDER_KINDS) {
    const value = asked[kind];
    if (value === undefined) continue;
    if (!isOneOf<ReminderTime>(REMINDER_TIMES[kind], value)) return null;
    valid[kind] = value;
  }
  if (Object.keys(valid).length === 0) return null;
  return { subscription: { endpoint: subscription.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } }, times: valid, timeZone };
}

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export function localClock(now: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "00";
  return { day: `${part("year")}-${part("month")}-${part("day")}`, minutes: Number(part("hour")) * 60 + Number(part("minute")) };
}

export function isDue(time: string, timeZone: string, now: Date) {
  const { minutes } = localClock(now, timeZone);
  return minutes - (minutes % SLOT_MINUTES) === toMinutes(time);
}

export function isTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || !value) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const dueKinds = ({ times, timeZone }: Pick<ReminderRequest, "times" | "timeZone">, now: Date) =>
  REMINDER_KINDS.filter((kind) => {
    const time = times[kind];
    return time !== undefined && isDue(time, timeZone, now);
  });
