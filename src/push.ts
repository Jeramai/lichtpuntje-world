import { api } from "./api";
import { isIos, isStandalone } from "./platform";

export type PushSupport = "ok" | "needs-home-screen" | "unsupported";

export function pushSupport(): PushSupport {
  if (isIos() && !isStandalone()) return "needs-home-screen";
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "unsupported";
  return "ok";
}

function keyToBytes(base64Url: string) {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(raw, (ch) => ch.charCodeAt(0));
}

export async function subscribe() {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error(`Notification permission: ${permission}`);
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  if (existing) return existing;
  const { publicKey } = await api("/api/push/key").then((r) => r.json() as Promise<{ publicKey: string }>);
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: keyToBytes(publicKey),
  });
}

export async function currentSubscription() {
  if (pushSupport() !== "ok") return null;
  const registration = await navigator.serviceWorker.ready;
  return registration.pushManager.getSubscription();
}

export async function sendTestPush(subscription: PushSubscription, delaySeconds: number) {
  const res = await api("/api/push/test", {
    method: "POST",
    body: JSON.stringify({ subscription: subscription.toJSON(), delaySeconds }),
  });
  return { status: res.status, body: (await res.json()) as unknown };
}

export async function closeNotifications() {
  if (pushSupport() !== "ok") return;
  const registration = await navigator.serviceWorker.ready;
  const open = await registration.getNotifications();
  open.forEach((notification) => notification.close());
}
