import { createHash, timingSafeEqual } from "node:crypto";
import type { PushSubscription } from "@block65/webcrypto-web-push";
import { Hono } from "hono";
import { stream } from "hono/streaming";
import { type ArticleEvent, DAILY_ARTICLES } from "../shared/article";
import { manifest } from "../shared/manifest";
import { parseArticleRequest, parseGlossRequest } from "./article-request";
import { userIdOf } from "./auth";
import { asAdmin, asUser, type UserClient } from "./backend";
import { streamArticle } from "./content/create-article";
import { glossArticle } from "./content/gloss";
import { countUse, DAILY_GLOSSES, dayOf, usedOn } from "./daily-limit";
import { readEnv } from "./env";
import { sendPush } from "./push";
import { deleteReminder, parseReminder, saveReminder, sendDueReminders } from "./reminders";

const MAX_DELAY_SECONDS = 20;

const env = readEnv();

export const app = new Hono<{ Variables: { userId: string; backend: UserClient; day: string } }>();

app.get("/api/manifest", (c) => c.body(JSON.stringify(manifest()), 200, { "content-type": "application/manifest+json" }));

app.get("/api/push/key", (c) => c.json({ publicKey: env.VAPID_PUBLIC_KEY }));

const digest = (text: string) => createHash("sha256").update(text).digest();
const isCronSecret = (given: string | undefined) =>
  Boolean(env.CRON_SECRET && given) && timingSafeEqual(digest(given ?? ""), digest(env.CRON_SECRET));

// Called every 15 minutes by the cron Worker in cron/.
app.post("/api/cron/reminders", async (c) => {
  if (!isCronSecret(c.req.header("authorization")?.replace(/^Bearer /, ""))) return c.json({ error: "forbidden" }, 403);
  return c.json({ sent: await sendDueReminders(env, new Date()) });
});

// Every route registered after this middleware needs a signed-in user.
app.use("/api/*", async (c, next) => {
  const jwt = c.req.header("authorization")?.replace(/^Bearer /, "");
  const backend = jwt ? asUser(env, jwt) : null;
  const userId = backend && (await userIdOf(backend));
  if (!backend || !userId) return c.json({ error: "sign-in required" }, 401);
  c.set("userId", userId);
  c.set("backend", backend);
  c.set("day", dayOf(c.req.header("x-time-zone"), new Date()));
  await next();
});

app.post("/api/article", async (c) => {
  const req = parseArticleRequest(await c.req.json().catch(() => null));
  if (!req) return c.json({ error: "invalid article request" }, 400);
  const userId = c.get("userId");
  const day = c.get("day");
  if ((await usedOn(c.get("backend"), "articles", day)) >= DAILY_ARTICLES) return c.json({ error: "daily limit" }, 429);
  c.header("content-type", "application/x-ndjson; charset=utf-8");
  c.header("cache-control", "no-store");
  return stream(c, async (out) => {
    const send = (event: ArticleEvent) => out.write(`${JSON.stringify(event)}\n`);
    try {
      for await (const step of streamArticle(env.GEMINI_API_KEY, req)) {
        console.log("article step", step.event.type, JSON.stringify(step.usage));
        if (step.event.type === "text") await countUse(env, "articles", userId, day);
        await send(step.event);
      }
    } catch (error) {
      console.error("article failed", error);
      await send({ type: "error", message: String(error) });
    }
  });
});

app.post("/api/article/gloss", async (c) => {
  const req = parseGlossRequest(await c.req.json().catch(() => null));
  if (!req) return c.json({ error: "invalid gloss request" }, 400);
  if ((await usedOn(c.get("backend"), "glosses", c.get("day"))) >= DAILY_GLOSSES) return c.json({ error: "daily limit" }, 429);
  await countUse(env, "glosses", c.get("userId"), c.get("day"));
  const gloss = await glossArticle(env.GEMINI_API_KEY, req.profile, req.article);
  console.log("gloss retry", JSON.stringify(gloss.usage));
  return c.json(gloss.data);
});

app.put("/api/reminder", async (c) => {
  const reminder = parseReminder(await c.req.json().catch(() => null));
  if (!reminder) return c.json({ error: "invalid reminder" }, 400);
  await saveReminder(c.get("backend"), reminder);
  return c.body(null, 204);
});

app.delete("/api/reminder", async (c) => {
  await deleteReminder(c.get("backend"), c.get("userId"));
  return c.body(null, 204);
});

// Every table that holds the user's id cascades on delete, so this removes all their server data.
app.delete("/api/account", async (c) => {
  const { error } = await asAdmin(env).deleteUser({ userId: c.get("userId") });
  if (error) throw new Error(`account delete failed: ${error.code} ${error.message}`);
  return c.body(null, 204);
});

// Sends only to the subscription in the request, so the endpoint can only notify the caller.
app.post("/api/push/test", async (c) => {
  const { subscription, delaySeconds = 0 } = await c.req.json<{
    subscription: PushSubscription;
    delaySeconds?: number;
  }>();
  if (!subscription?.endpoint?.startsWith("https://") || !subscription.keys?.p256dh) {
    return c.json({ error: "invalid subscription" }, 400);
  }
  const delay = Math.min(Math.max(0, delaySeconds), MAX_DELAY_SECONDS) * 1000;
  await new Promise((resolve) => setTimeout(resolve, delay));
  return c.json(await sendPush(env, subscription, { title: "Lichtpuntje", body: "Klaar voor een nieuw onderwerp?", url: "/" }));
});
