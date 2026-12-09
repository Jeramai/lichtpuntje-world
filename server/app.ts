import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import type { PushSubscription } from "@block65/webcrypto-web-push";
import { type Context, Hono } from "hono";
import { stream } from "hono/streaming";
import { type ArticleEvent, type ArticleRequest, DAILY_ARTICLES, LEVELS } from "../shared/article";
import { isOneOf } from "../shared/is-one-of";
import { LANGUAGES, TARGET_LANGUAGES } from "../shared/languages";
import { manifest } from "../shared/manifest";
import { articlePage, robots, sitemap } from "./article-page";
import { isUuid, parseArticleRequest, parseGlossRequest, parseMarks } from "./article-request";
import { userIdOf } from "./auth";
import { asAdmin, asUser, type UserClient } from "./backend";
import { streamArticle } from "./content/create-article";
import { glossArticle } from "./content/gloss";
import { countUse, DAILY_GLOSSES, dayOf, usedOn } from "./daily-limit";
import {
  findArticle,
  findGloss,
  findUnread,
  followUpSubject,
  history,
  learnedDays,
  markLearned,
  markRead,
  newestArticles,
  readerCopy,
  saveMarks,
  shelf,
  storeArticle,
  storeGloss,
  sitemapEntries,
  storeImage,
  textOf,
  usedSources,
  visitorArticle,
} from "./library";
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

const LANGUAGE_CODES = Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[];
const nativeOf = (value: string | undefined) => (isOneOf(LANGUAGE_CODES, value) ? value : undefined);

// Only production asks search engines in; a preview copy of every page would compete with it.
const indexable = process.env.AMPLIFY_ENVIRONMENT_NAME === "production";

// Never from x-forwarded-host: a forged header would set canonical links and where the page shell comes from.
// The CDN reaches the server over http, so only localhost keeps the scheme it reports.
const originOf = (c: Context) => {
  const url = new URL(c.req.url);
  return url.hostname === "localhost" ? url.origin : `https://${url.host}`;
};

// One deployment serves one index.html per origin, so a deployed process fetches each once.
const shells = new Map<string, Promise<string>>();
function readShell(origin: string) {
  const load = async () => {
    const res = await fetch(`${origin}/index.html`, { headers: { "user-agent": "lichtpuntje-world-server" } });
    if (!res.ok) throw new Error(`index.html failed: ${res.status}`);
    return res.text();
  };
  if (!process.env.AMPLIFY_DEPLOYMENT_ID) return load();
  const cached =
    shells.get(origin) ??
    load().catch((error: unknown) => {
      shells.delete(origin);
      throw error;
    });
  shells.set(origin, cached);
  return cached;
}

app.get("/article/:id", async (c) => {
  const id = c.req.param("id");
  const origin = originOf(c);
  const found = isUuid(id) ? await visitorArticle(env, id, "en") : undefined;
  const html = articlePage(await readShell(origin), found?.row, `${origin}/article/${id}`, indexable);
  return c.html(html, found ? 200 : 404);
});

app.get("/sitemap.xml", async (c) =>
  c.body(sitemap(originOf(c), indexable ? await sitemapEntries(env) : []), 200, { "content-type": "application/xml; charset=utf-8" }),
);

app.get("/robots.txt", (c) => c.text(robots(originOf(c), indexable)));

app.get("/api/public/articles", async (c) => c.json(await newestArticles(env, Number(c.req.query("limit")) || 60)));

app.get("/api/public/article/:id", async (c) => {
  const id = c.req.param("id");
  const native = nativeOf(c.req.query("native"));
  if (!isUuid(id) || !native) return c.json({ error: "invalid article request" }, 400);
  const found = await visitorArticle(env, id, native);
  if (!found) return c.json({ error: "no such article" }, 404);
  const { row: _, ...copy } = found;
  return c.json(copy);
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

// A follow-up is always written fresh; any other request first gets an article another reader made.
app.post("/api/article", async (c) => {
  const req = parseArticleRequest(await c.req.json().catch(() => null));
  if (!req) return c.json({ error: "invalid article request" }, 400);
  const backend = c.get("backend");
  const userId = c.get("userId");
  const day = c.get("day");
  const subject = await followUpSubject(backend, req.followUpOf);
  const unread = subject ? undefined : await findUnread(backend, req);
  if (!unread && (await usedOn(backend, "articles", day)) >= DAILY_ARTICLES) return c.json({ error: "daily limit" }, 429);
  c.header("content-type", "application/x-ndjson; charset=utf-8");
  c.header("cache-control", "no-store");
  return stream(c, async (out) => {
    const send = (event: ArticleEvent) => out.write(`${JSON.stringify(event)}\n`);
    try {
      if (unread) {
        await markRead(backend, unread.id, day, req.followUpOf);
        await send({ type: "text", id: unread.id, article: textOf(unread, req.profile.native, new Date().toISOString()) });
        await send({ type: "image", image: unread.image ?? undefined });
        await send({ type: "gloss", ...(await glossFor(unread.id, req)) });
        return;
      }
      const id = randomUUID();
      const used = await usedSources(backend, req.profile.target, req.profile.level);
      const fresh = { ...req, skipUrls: [...(req.skipUrls ?? []), ...used] };
      for await (const step of streamArticle(env.GEMINI_API_KEY, fresh, id, subject)) {
        console.log("article step", step.event.type, JSON.stringify(step.usage));
        const { event } = step;
        if (event.type === "text") {
          await countUse(env, "articles", userId, day);
          await storeArticle(env, id, userId, event.article);
          await markRead(backend, id, day, req.followUpOf);
        }
        if (event.type === "image") await storeImage(env, id, event.image);
        if (event.type === "gloss") {
          const { type: _, ...gloss } = event;
          await storeGloss(env, id, req.profile.native, gloss);
        }
        await send(event);
      }
    } catch (error) {
      console.error("article failed", error);
      await send({ type: "error", message: String(error) });
    }
  });

  async function glossFor(id: string, ask: ArticleRequest) {
    const stored = await findGloss(backend, id, ask.profile.native);
    if (stored) return stored;
    const row = await findArticle(backend, id);
    if (!row) throw new Error(`article ${id} is gone`);
    const gloss = await glossArticle(env.GEMINI_API_KEY, ask.profile, { title: row.title, imageQuery: "", paragraphs: row.paragraphs });
    await storeGloss(env, id, ask.profile.native, gloss.data);
    return gloss.data;
  }
});

app.post("/api/article/gloss", async (c) => {
  const req = parseGlossRequest(await c.req.json().catch(() => null));
  if (!req) return c.json({ error: "invalid gloss request" }, 400);
  const backend = c.get("backend");
  const row = req.articleId ? await findArticle(backend, req.articleId) : undefined;
  if (req.articleId && !row) return c.json({ error: "no such article" }, 404);
  const stored = row && (await findGloss(backend, row.id, req.profile.native));
  if (stored) return c.json(stored);
  if ((await usedOn(backend, "glosses", c.get("day"))) >= DAILY_GLOSSES) return c.json({ error: "daily limit" }, 429);
  await countUse(env, "glosses", c.get("userId"), c.get("day"));
  const article = row ? { title: row.title, imageQuery: "", paragraphs: row.paragraphs } : req.article;
  if (!article) return c.json({ error: "invalid gloss request" }, 400);
  // A stored article keeps its own language and level; only the native language comes from the reader.
  const profile = row ? textOf(row, req.profile.native).profile : req.profile;
  const gloss = await glossArticle(env.GEMINI_API_KEY, profile, article);
  console.log("gloss retry", JSON.stringify(gloss.usage));
  if (row) await storeGloss(env, row.id, req.profile.native, gloss.data);
  return c.json(gloss.data);
});

app.get("/api/article/:id", async (c) => {
  const id = c.req.param("id");
  const native = nativeOf(c.req.query("native"));
  if (!isUuid(id) || !native) return c.json({ error: "invalid article request" }, 400);
  const copy = await readerCopy(c.get("backend"), id, native);
  return copy ? c.json(copy) : c.json({ error: "no such article" }, 404);
});

app.post("/api/article/:id/read", async (c) => {
  const id = c.req.param("id");
  if (!isUuid(id)) return c.json({ error: "invalid article" }, 400);
  await markRead(c.get("backend"), id, c.get("day"));
  return c.body(null, 204);
});

app.put("/api/article/:id/marks", async (c) => {
  const id = c.req.param("id");
  const marks = parseMarks(await c.req.json().catch(() => null));
  if (!isUuid(id) || !marks) return c.json({ error: "invalid marks" }, 400);
  await saveMarks(c.get("backend"), id, marks);
  return c.body(null, 204);
});

app.get("/api/history", async (c) => {
  const native = nativeOf(c.req.query("native"));
  if (!native) return c.json({ error: "invalid history request" }, 400);
  return c.json(await history(c.get("backend"), native));
});

app.get("/api/library", async (c) => {
  const target = c.req.query("target");
  const level = c.req.query("level");
  if (!isOneOf(TARGET_LANGUAGES, target) || !isOneOf(LEVELS, level)) return c.json({ error: "invalid library request" }, 400);
  return c.json(await shelf(c.get("backend"), target, level));
});

app.get("/api/days", async (c) => c.json(await learnedDays(c.get("backend"))));

app.post("/api/days", async (c) => {
  await markLearned(c.get("backend"), c.get("day"));
  return c.body(null, 204);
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
