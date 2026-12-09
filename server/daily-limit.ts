import { isTimeZone, localClock } from "../shared/reminder";
import type { Env } from "./env";
import { asServer, type UserClient } from "./backend";

export const DAILY_GLOSSES = 6;

type Kind = "articles" | "glosses";

// The app sends its own zone; an older app or a bad value counts on the Amsterdam day.
export const dayOf = (timeZone: string | undefined, now: Date) => localClock(now, isTimeZone(timeZone) ? timeZone : "Europe/Amsterdam").day;

export async function usedOn(backend: UserClient, kind: Kind, day: string) {
  const { data, error } = await backend.from("usage").select("count").eq("kind", kind).eq("day", day).maybeSingle();
  if (error) throw new Error(`usage read failed: ${error.code} ${error.message}`);
  return (data?.count as number | undefined) ?? 0;
}

export async function countUse(env: Env, kind: Kind, userId: string, day: string) {
  const { error } = await asServer(env).rpc("count_use", { p_owner: userId, p_kind: kind, p_day: day });
  if (error) throw new Error(`usage count failed: ${error.code} ${error.message}`);
}
