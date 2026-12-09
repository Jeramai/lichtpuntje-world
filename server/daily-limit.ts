import type { Env } from "./env";
import { asServer, type UserClient } from "./backend";

export const DAILY_GLOSSES = 6;

type Kind = "articles" | "glosses";

export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(new Date());

export async function usedToday(backend: UserClient, kind: Kind) {
  const { data, error } = await backend.from("usage").select("count").eq("kind", kind).eq("day", today()).maybeSingle();
  if (error) throw new Error(`usage read failed: ${error.code} ${error.message}`);
  return (data?.count as number | undefined) ?? 0;
}

export async function countUse(env: Env, kind: Kind, userId: string) {
  const { error } = await asServer(env).rpc("count_use", { p_owner: userId, p_kind: kind, p_day: today() });
  if (error) throw new Error(`usage count failed: ${error.code} ${error.message}`);
}
