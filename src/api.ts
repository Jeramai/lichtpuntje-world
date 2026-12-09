import { backend } from "./backend";
import { accessToken } from "./session";

const send = (path: string, init: RequestInit, token: string | null) =>
  fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      "x-time-zone": Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

// The cached JWT can outlive a session that ended elsewhere, so a 401 asks the backend once more.
export async function api(path: string, init: RequestInit = {}) {
  const res = await send(path, init, await accessToken());
  if (res.status !== 401) return res;
  const retry = await send(path, init, await accessToken(true));
  if (retry.status === 401) await backend().auth.signOut();
  return retry;
}
