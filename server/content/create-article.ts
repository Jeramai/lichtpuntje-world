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
const MAX_PICKS = 3;

async function readItems(topic: Topic, target: TargetLanguage) {
  const lists = await Promise.all(
    topicSources(topic, target).map((s) => (s.kind === "rss" ? readFeed(s.url) : readDidYouKnow()).catch(() => [])),
  );
  return lists.flat();
}

type Source = { text: string; full: boolean; image?: ArticleImage };

async function readSource(item: SourceItem): Promise<Source> {
  const host = new URL(item.url).hostname.replace(/^www\./, "");
  const page = item.url.includes("wikipedia.org/wiki/")
    ? { ...(await readWikipediaArticle(item.url).catch(() => ({ text: "", imageUrl: undefined }))), siteName: "Wikipedia" }
    : await readPage(item.url).catch(() => ({ text: "", imageUrl: undefined, siteName: undefined }));
  const full = page.text.length >= MIN_SOURCE_CHARS;
  return {
    text: full ? page.text : `${item.title}\n${item.summary}`,
    full,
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
async function chooseSource(
  apiKey: string,
  req: ArticleRequest,
  subject: string | undefined,
): Promise<{ item: SourceItem; source: Source; usage: Usage[] }> {
  const page = subject ? await findWikipediaPage(subject, MIN_SOURCE_CHARS).catch(() => undefined) : undefined;
  if (page && !req.skipUrls?.includes(page.url)) return { item: page, source: await readSource(page), usage: [] };
  return pickSource(apiKey, req, await readItems(req.topic, req.profile.target));
}

// An item whose page gives no text is passed over; its headline is used only when no pick has a full text.
async function pickSource(apiKey: string, { topic, skipUrls = [] }: ArticleRequest, items: SourceItem[]) {
  const skip = [...skipUrls];
  const usage: Usage[] = [];
  let headline: { item: SourceItem; source: Source } | undefined;
  let reason = "";
  for (let pick = 0; pick < MAX_PICKS; pick++) {
    const picked = await pickItem(apiKey, topic, items, skip).catch((error: unknown) => {
      if (!headline) throw error;
    });
    if (!picked) break;
    usage.push(picked.usage);
    reason = picked.reason;
    if (!picked.item) break;
    const source = await readSource(picked.item);
    if (source.full) return { item: picked.item, source, usage };
    console.log("page without text", picked.item.url);
    headline ??= { item: picked.item, source };
    skip.push(picked.item.url);
  }
  if (!headline) throw new Error(`No positive item for ${topic}: ${reason}`);
  return { ...headline, usage };
}

export async function* streamArticle(apiKey: string, req: ArticleRequest, id: string, subject?: string): AsyncGenerator<Step> {
  const { item, source, usage } = await chooseSource(apiKey, req, subject);
  const written = await writeArticle(apiKey, req.profile, { title: item.title, text: source.text }, req.savedWords);
  yield {
    event: {
      type: "text",
      id,
      article: {
        topic: req.topic,
        title: written.data.title,
        paragraphs: written.data.paragraphs,
        source: { title: item.title, url: item.url },
        profile: req.profile,
        model: written.usage.model,
        createdAt: new Date().toISOString(),
        followUp: usableFollowUp(written.data.followUp),
      },
    },
    usage: [...usage, written.usage],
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
