import type { Env } from "./env";
import { buildPushPayload, type PushSubscription } from "@block65/webcrypto-web-push";

export type PushNotice = { title: string; body: string; url?: string; tag?: string };

const THREE_HOURS_S = 3 * 60 * 60;

// High urgency wakes a sleeping Android phone; at normal urgency it held the push past its TTL.
export async function sendPush(env: Env, subscription: PushSubscription, notice: PushNotice) {
  const payload = await buildPushPayload(
    { data: notice, options: { ttl: THREE_HOURS_S, urgency: "high", topic: notice.tag } },
    subscription,
    { subject: env.VAPID_SUBJECT, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY },
  );
  const res = await fetch(subscription.endpoint, payload);
  return { status: res.status, body: res.ok ? "" : await res.text() };
}
