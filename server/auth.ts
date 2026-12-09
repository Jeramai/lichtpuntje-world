import type { UserClient } from "./backend";

// The backend checks the JWT; a refused or expired token reads as no user.
export async function userIdOf(backend: UserClient) {
  const { data, error } = await backend.from("me").select("id").maybeSingle();
  return error ? null : ((data?.id as string | null | undefined) ?? null);
}
