import type { ArticleEvent, ArticleImage, ArticleRequest, FollowUp, Topic } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";
import type { Usage } from "../ai/gemini";
import { topicSources } from "./feeds";
import { readPage } from "./page-text";
import { pickItem } from "./pick";
import { readFeed } from "./rss";
import type { SourceItem } from "./source-item";
import { findWikipediaImage, findWikipediaPage, readDidYouKnow, readWikipediaArticle } from "./wikipedia";
import { glossArticle } from "./gloss";
import { writeArticle } from "./write";

const MIN_SOURCE_CHARS = 300;

async function readItems(topic: Topic, target: TargetLanguage) {
  const lists = await Promise.all(
    topicSources(topic, target).map((s) => (s.kind === "rss" ? readFeed(s.url) : readDidYouKnow()).catch(() => [])),
  );
  return lists.flat();
}

async function readSource(item: SourceItem): Promise<{ text: string; image?: ArticleImage }> {
  const host = new URL(item.url).hostname.replace(/^www\./, "");
  const page = item.url.includes("wikipedia.org/wiki/")
    ? { ...(await readWikipediaArticle(item.url).catch(() => ({ text: "", imageUrl: undefined }))), siteName: "Wikipedia" }
    : await readPage(item.url).catch(() => ({ text: "", imageUrl: undefined, siteName: undefined }));
  return {
    text: page.text.length >= MIN_SOURCE_CHARS ? page.text : `${item.title}\n${item.summary}`,
    image: page.imageUrl ? { url: page.imageUrl, credit: page.siteName ?? host, link: item.url } : undefined,
  };
}

async function fallbackImage(subject: string): Promise<ArticleImage | undefined> {
  const found = await findWikipediaImage(subject).catch(() => undefined);
  return found && { url: found.url, credit: "Wikipedia", link: found.link };
}

type Step = { event: ArticleEvent; usage: Usage[] };

const usableFollowUp = (followUp: FollowUp | undefined) => (followUp?.subject.trim() && followUp.idea.trim() ? followUp : undefined);

// A follow-up reads its Wikipedia page; a missing or skipped page falls back to the topic's feeds.
async function chooseItem(apiKey: string, req: ArticleRequest, subject: string | undefined) {
  const page = subject ? await findWikipediaPage(subject, MIN_SOURCE_CHARS).catch(() => undefined) : undefined;
  if (page && !req.skipUrls?.includes(page.url)) return { item: page, reason: "follow-up", usage: [] };
  const picked = await pickItem(apiKey, req.topic, await readItems(req.topic, req.profile.target), req.skipUrls);
  return { ...picked, usage: [picked.usage] };
}

export async function* streamArticle(apiKey: string, req: ArticleRequest, id: string, subject?: string): AsyncGenerator<Step> {
  const picked = await chooseItem(apiKey, req, subject);
  if (!picked.item) throw new Error(`No positive item for ${req.topic}: ${picked.reason}`);
  const source = await readSource(picked.item);
  const written = await writeArticle(apiKey, req.profile, { title: picked.item.title, text: source.text }, req.savedWords);
  yield {
    event: {
      type: "text",
      id,
      article: {
        topic: req.topic,
        title: written.data.title,
        paragraphs: written.data.paragraphs,
        source: { title: picked.item.title, url: picked.item.url },
        profile: req.profile,
        model: written.usage.model,
        createdAt: new Date().toISOString(),
        followUp: usableFollowUp(written.data.followUp),
      },
    },
    usage: [...picked.usage, written.usage],
  };

  const pending = new Map<string, Promise<Step>>([
    [
      "image",
      (source.image ? Promise.resolve(source.image) : fallbackImage(written.data.imageQuery)).then((image) => ({
        event: { type: "image", image },
        usage: [],
      })),
    ],
    [
      "gloss",
      glossArticle(apiKey, req.profile, written.data).then((gloss) => ({
        event: { type: "gloss", ...gloss.data },
        usage: gloss.usage,
      })),
    ],
  ]);
  while (pending.size) {
    const step = await Promise.race(pending.values());
    pending.delete(step.event.type);
    yield step;
  }
}
