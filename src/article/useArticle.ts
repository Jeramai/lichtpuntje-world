import { useCallback, useEffect, useRef, useState } from "react";
import type { ArticleGloss, ArticleImage, ArticleText, Topic, WritingProfile } from "../../shared/article";
import { assembleArticle } from "../../shared/assemble-article";
import { articlesSince, getArticle, putArticle, type StoredArticle } from "../db";
import { dueLemmas, markLearnedToday } from "../practice/cards";
import { DailyLimitError, readArticleEvents, requestGloss } from "./article-stream";

export type ArticleStatus = "writing" | "reading" | "failed" | "limit";
export type ArticleSource = { topic: Topic; followUpOf?: string } | { id: string };

const EMPTY_GLOSS: ArticleGloss = { titleTranslation: "", translations: [], glossary: [] };
const SKIP_DAYS = 30;
const WOVEN_WORDS = 5;

const textOf = (article: StoredArticle): ArticleText => ({
  ...article,
  paragraphs: article.paragraphs.map((p) => p.map((s) => s.text)),
});

async function recentSourceUrls() {
  const since = new Date(Date.now() - SKIP_DAYS * 24 * 60 * 60 * 1000).toISOString();
  return (await articlesSince(since)).map((a) => a.source.url);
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
      const gloss = await requestGloss(profile, textOf(stored)).catch(() => null);
      if (gloss) void save({ ...assembleArticle(textOf(stored), gloss, stored.image), id: stored.id, complete: true });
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
      void getArticle(source.id).then(async (stored) => {
        if (!stored) return setStatus("failed");
        setArticle(stored);
        setStatus("reading");
        if (!stored.complete) await finishGloss(stored);
      });
      return;
    }

    const id = crypto.randomUUID();
    let text: ArticleText | undefined;
    let gloss: ArticleGloss | undefined;
    let image: ArticleImage | undefined;
    const { followUpOf } = source;
    const store = () => {
      if (text) void save({ ...assembleArticle(text, gloss ?? EMPTY_GLOSS, image), id, complete: Boolean(gloss), followUpOf });
    };

    void (async () => {
      const [skipUrls, savedWords, likedArticle] = await Promise.all([
        recentSourceUrls(),
        dueLemmas(WOVEN_WORDS).catch(() => []),
        followUpOf ? getArticle(followUpOf) : undefined,
      ]);
      const subject = likedArticle?.followUp?.subject;
      for (let tries = 0; tries < 2 && !text; tries++) {
        try {
          await readArticleEvents({ topic: source.topic, profile, skipUrls, savedWords, subject }, (event) => {
            if (event.type === "error") throw new Error(event.message);
            if (event.type === "text") {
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
        const retried = await requestGloss(profile, text).catch(() => undefined);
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
    },
    [article, save],
  );

  return { article, status, retry, mark };
}
