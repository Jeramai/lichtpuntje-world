import { useCallback, useEffect, useRef, useState } from "react";
import type { ArticleGloss, ArticleImage, ArticleText, Topic, WritingProfile } from "../../shared/article";
import { assembleArticle } from "../../shared/assemble-article";
import { articlesSince, getArticle, putArticle, type StoredArticle } from "../db";
import { EMPTY_GLOSS, fetchCopy, postRead, putMarks, storedFrom } from "../library/library-api";
import { dueLemmas, markLearnedToday } from "../practice/cards";
import { DailyLimitError, readArticleEvents, requestGloss } from "./article-stream";
import type { TargetLanguage } from "../../shared/languages";

export type ArticleStatus = "writing" | "reading" | "failed" | "limit";
export type ArticleSource = { topic: Topic; followUpOf?: string } | { id: string };

const SKIP_DAYS = 30;
const WOVEN_WORDS = 5;

const textOf = (article: StoredArticle): ArticleText => ({
  ...article,
  paragraphs: article.paragraphs.map((p) => p.map((s) => s.text)),
});

async function recentSourceUrls(target: TargetLanguage) {
  const since = new Date(Date.now() - SKIP_DAYS * 24 * 60 * 60 * 1000).toISOString();
  return (await articlesSince(since)).filter((a) => a.profile.target === target).map((a) => a.source.url);
}

// An article from the library or another device is not on this device yet; opening it counts as a read.
// A local copy with word help in an earlier own language is replaced, but still opens offline.
async function openArticle(id: string, native: WritingProfile["native"]) {
  const local = await getArticle(id);
  if (local?.profile.native === native) return local;
  const copy = await fetchCopy(id, native).catch(() => undefined);
  if (!copy) return local;
  const stored = storedFrom(copy.readAt ? copy : { ...copy, article: { ...copy.article, createdAt: new Date().toISOString() } });
  await putArticle(stored);
  if (!copy.readAt) {
    void postRead(id).catch(console.error);
    void markLearnedToday();
  }
  return stored;
}

export function useArticle(profile: WritingProfile, source: ArticleSource) {
  const [article, setArticle] = useState<StoredArticle>();
  const [status, setStatus] = useState<ArticleStatus>("writing");
  const [attempt, setAttempt] = useState(0);
  const started = useRef("");
  const marks = useRef<Pick<StoredArticle, "liked" | "feel">>({});

  // A like or vote can land while the gloss is still on its way; the later save must keep it.
  const save = useCallback((next: StoredArticle) => {
    const kept = { ...next, ...marks.current };
    setArticle(kept);
    return putArticle(kept);
  }, []);

  const finishGloss = useCallback(
    async (stored: StoredArticle) => {
      const gloss = await requestGloss({ ...stored.profile, native: profile.native }, stored.id, textOf(stored)).catch(() => null);
      if (gloss) void save({ ...assembleArticle(textOf(stored), gloss, stored.image), id: stored.id, complete: !gloss.partial });
    },
    [profile, save],
  );

  const sourceKey = "id" in source ? source.id : `${source.topic}:${source.followUpOf ?? ""}`;

  // Runs once per article and attempt, also under StrictMode, so a remount never starts a second paid request.
  useEffect(() => {
    const run = `${sourceKey}:${attempt}`;
    if (started.current === run) return;
    started.current = run;

    if ("id" in source) {
      void openArticle(source.id, profile.native).then(async (stored) => {
        if (!stored) return setStatus("failed");
        setArticle(stored);
        setStatus("reading");
        if (!stored.complete) await finishGloss(stored);
      });
      return;
    }

    let id = "";
    let text: ArticleText | undefined;
    let gloss: ArticleGloss | undefined;
    let image: ArticleImage | undefined;
    const { followUpOf } = source;
    const store = () => {
      if (text)
        void save({ ...assembleArticle(text, gloss ?? EMPTY_GLOSS, image), id, complete: Boolean(gloss) && !gloss?.partial, followUpOf });
    };

    void (async () => {
      const [skipUrls, savedWords] = await Promise.all([
        recentSourceUrls(profile.target),
        dueLemmas(profile.target, WOVEN_WORDS).catch(() => []),
      ]);
      for (let tries = 0; tries < 2 && !text; tries++) {
        try {
          await readArticleEvents({ topic: source.topic, profile, skipUrls, savedWords, followUpOf }, (event) => {
            if (event.type === "error") throw new Error(event.message);
            if (event.type === "text") {
              id = event.id;
              text = event.article;
              if (window.location.pathname === "/read") window.history.replaceState(window.history.state, "", `/article/${id}`);
              setStatus("reading");
              void markLearnedToday();
            }
            if (event.type === "image") image = event.image;
            if (event.type === "gloss") gloss = event;
            store();
          });
        } catch (error) {
          if (error instanceof DailyLimitError) return setStatus("limit");
        }
      }
      if (!text) return setStatus("failed");
      if (!gloss) {
        const retried = await requestGloss(profile, id, text).catch(() => undefined);
        if (retried) gloss = retried;
        store();
      }
    })();
  }, [attempt, sourceKey, source, profile, save, finishGloss]);

  const retry = useCallback(() => {
    setStatus("writing");
    setAttempt((n) => n + 1);
  }, []);

  const mark = useCallback(
    async (change: Pick<StoredArticle, "liked" | "feel">) => {
      if (!article) return;
      marks.current = { ...marks.current, ...change };
      await save(article);
      void putMarks(article.id, { ...article, ...marks.current }).catch(console.error);
    },
    [article, save],
  );

  return { article, status, retry, mark };
}
