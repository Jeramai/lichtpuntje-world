import { api } from "./api";
import { backend } from "./backend";
import { eraseEverything, forgetAccount } from "./db";

const CLEANUP_MS = 3000;

export async function signOut() {
  await backend().auth.signOut();
  await Promise.race([forgetAccount().catch(() => undefined), new Promise((resolve) => setTimeout(resolve, CLEANUP_MS))]);
  window.location.replace("/");
}

async function unsubscribePush() {
  const registration = await navigator.serviceWorker?.getRegistration();
  await (await registration?.pushManager.getSubscription())?.unsubscribe();
}

export async function deleteAccount() {
  const res = await api("/api/account", { method: "DELETE" });
  if (!res.ok) throw new Error(`Account not deleted: ${res.status}`);
  // The account is gone now, so a stuck cleanup, such as a database another tab holds open, must not keep the reader here.
  const cleanup = Promise.allSettled([unsubscribePush(), eraseEverything()]);
  await Promise.race([cleanup, new Promise((resolve) => setTimeout(resolve, CLEANUP_MS))]);
  localStorage.clear();
  window.location.replace("/");
}
