import type {
  ArticleGloss,
  ArticleImage,
  ArticleRequest,
  ArticleText,
  FollowUp,
  Length,
  Level,
  LibraryArticle,
  NewestEntry,
  ShelfEntry,
  Style,
  Topic,
} from "../shared/article";
import type { LanguageCode, TargetLanguage } from "../shared/languages";
import { asServer, asVisitor, type UserClient } from "./backend";
import type { Env } from "./env";

const SHELF_SIZE = 60;
const NEWEST_MAX = 60;
const SITEMAP_SIZE = 50000;
const HISTORY_SIZE = 200;

export type ArticleRow = {
  id: string;
  target: TargetLanguage;
  level: Level;
  style: Style;
  length: Length;
  topic: Topic;
  title: string;
  paragraphs: string[][];
  source: { title: string; url: string };
  image: ArticleImage | null;
  follow_up: FollowUp | null;
  model: string;
  created_at: string;
};

type GlossRow = { native: string; gloss: ArticleGloss };
type ReadRow = { article_id: string; read_at: string; liked: boolean; feel: "easy" | "hard" | null; follow_up_of: string | null };

// Postgres answers with an offset; the app compares ISO strings with a Z.
const iso = (timestamp: string) => new Date(timestamp).toISOString();

const fail = (what: string, error: { code?: string; message: string }) => new Error(`${what} failed: ${error.code} ${error.message}`);

export const textOf = (row: ArticleRow, native: LanguageCode, createdAt = row.created_at): ArticleText => ({
  topic: row.topic,
  title: row.title,
  paragraphs: row.paragraphs,
  source: row.source,
  profile: { target: row.target, native, level: row.level, style: row.style, length: row.length },
  model: row.model,
  createdAt: iso(createdAt),
  followUp: row.follow_up ?? undefined,
});

export async function storeArticle(env: Env, id: string, authorId: string | null, text: ArticleText) {
  const { error } = await asServer(env)
    .from("articles")
    .insert({
      id,
      author_id: authorId,
      target: text.profile.target,
      level: text.profile.level,
      style: text.profile.style,
      length: text.profile.length,
      topic: text.topic,
      title: text.title,
      paragraphs: text.paragraphs,
      source: text.source,
      follow_up: text.followUp ?? null,
      model: text.model,
    });
  if (error) throw fail("article insert", error);
}

export async function storeImage(env: Env, id: string, image: ArticleImage | undefined) {
  if (!image) return;
  const { error } = await asServer(env).from("articles").update({ image }).eq("id", id);
  if (error) throw fail("image update", error);
}

// Stored word help is for every reader, so partial help is shown but not kept.
export async function storeGloss(env: Env, id: string, native: LanguageCode, gloss: ArticleGloss) {
  if (gloss.partial) return;
  const { error } = await asServer(env)
    .from("article_glosses")
    .upsert({ article_id: id, native, gloss }, { onConflict: "article_id,native", ignoreDuplicates: true });
  if (error) throw fail("gloss insert", error);
}

export async function findArticle(backend: UserClient, id: string) {
  const { data, error } = await backend.from("articles").select("*").eq("id", id).maybeSingle();
  if (error) throw fail("article read", error);
  return (data as ArticleRow | null) ?? undefined;
}

export async function findGloss(backend: UserClient, id: string, native: LanguageCode) {
  const { data, error } = await backend.from("article_glosses").select("gloss").eq("article_id", id).eq("native", native).maybeSingle();
  if (error) throw fail("gloss read", error);
  return (data as { gloss: ArticleGloss } | null)?.gloss;
}

// The follow-up subject comes from the stored article, so a client cannot steer Gemini with its own text.
export async function followUpSubject(backend: UserClient, id: string | undefined) {
  return id ? (await findArticle(backend, id))?.follow_up?.subject : undefined;
}

// One source makes one article per level; other levels may retell it.
export async function usedSources(client: UserClient, target: TargetLanguage, level: Level) {
  const { data, error } = await client.from("articles").select("source").eq("target", target).eq("level", level);
  if (error) throw fail("used sources read", error);
  return (data as { source: { url: string } }[]).map((row) => row.source.url);
}

export async function findUnread(backend: UserClient, req: ArticleRequest) {
  const { data, error } = await backend.rpc("next_shared_article", {
    p_target: req.profile.target,
    p_level: req.profile.level,
    p_length: req.profile.length,
    p_topic: req.topic,
    p_skip_urls: req.skipUrls ?? [],
  });
  if (error) throw fail("unread article read", error);
  return (data as ArticleRow[])[0];
}

export async function markLearned(backend: UserClient, day: string) {
  const { error } = await backend.from("learned_days").upsert({ day }, { onConflict: "owner_id,day", ignoreDuplicates: true });
  if (error) throw fail("learned day insert", error);
}

export async function markRead(backend: UserClient, articleId: string, day: string, followUpOf?: string) {
  const { error } = await backend
    .from("reads")
    .upsert(
      { article_id: articleId, day, follow_up_of: followUpOf ?? null },
      { onConflict: "owner_id,article_id", ignoreDuplicates: true },
    );
  if (error) throw fail("read insert", error);
  await markLearned(backend, day);
}

export async function saveMarks(backend: UserClient, articleId: string, marks: { liked: boolean; feel: "easy" | "hard" | null }) {
  const { error } = await backend.from("reads").update(marks).eq("article_id", articleId);
  if (error) throw fail("marks update", error);
}

export async function learnedDays(backend: UserClient) {
  const { data, error } = await backend.from("learned_days").select("day");
  if (error) throw fail("learned days read", error);
  return (data as { day: string }[]).map((row) => row.day);
}

export async function readerCopy(backend: UserClient, id: string, native: LanguageCode): Promise<LibraryArticle | undefined> {
  const [row, gloss, read] = await Promise.all([
    findArticle(backend, id),
    findGloss(backend, id, native),
    backend.from("reads").select("article_id, read_at, liked, feel, follow_up_of").eq("article_id", id).maybeSingle(),
  ]);
  if (read.error) throw fail("read read", read.error);
  return row && libraryArticle(row, native, gloss, (read.data as ReadRow | null) ?? undefined);
}

export async function history(backend: UserClient, native: LanguageCode): Promise<LibraryArticle[]> {
  const { data, error } = await backend
    .from("reads")
    .select("article_id, read_at, liked, feel, follow_up_of, articles(*, article_glosses(native, gloss))")
    .order("read_at", { ascending: false })
    .limit(HISTORY_SIZE);
  if (error) throw fail("history read", error);
  // The client has no schema types, so it cannot know a many-to-one embed is one object.
  return (data as unknown as (ReadRow & { articles: ArticleRow & { article_glosses: GlossRow[] } })[]).map((read) =>
    libraryArticle(read.articles, native, read.articles.article_glosses.find((g) => g.native === native)?.gloss, read),
  );
}

export async function shelf(backend: UserClient, target: TargetLanguage, level: Level): Promise<ShelfEntry[]> {
  const [articles, reads] = await Promise.all([
    backend
      .from("articles")
      .select("id, topic, title, paragraphs, image, created_at")
      .eq("listed", true)
      .eq("target", target)
      .eq("level", level)
      .order("created_at", { ascending: false })
      .limit(SHELF_SIZE),
    backend.from("reads").select("article_id"),
  ]);
  if (articles.error) throw fail("shelf read", articles.error);
  if (reads.error) throw fail("shelf reads read", reads.error);
  const read = new Set((reads.data as { article_id: string }[]).map((row) => row.article_id));
  return (articles.data as Pick<ArticleRow, "id" | "topic" | "title" | "paragraphs" | "image" | "created_at">[]).map((row) => ({
    id: row.id,
    topic: row.topic,
    title: row.title,
    teaser: row.paragraphs[0]?.[0] ?? "",
    image: row.image ?? undefined,
    createdAt: iso(row.created_at),
    read: read.has(row.id),
  }));
}

function libraryArticle(row: ArticleRow, native: LanguageCode, gloss: ArticleGloss | undefined, read: ReadRow | undefined): LibraryArticle {
  return {
    id: row.id,
    article: textOf(row, native, read?.read_at),
    image: row.image ?? undefined,
    gloss,
    readAt: read && iso(read.read_at),
    liked: read?.liked,
    feel: read?.feel ?? undefined,
    followUpOf: read?.follow_up_of ?? undefined,
  };
}

// Visitors see only images from Wikimedia, whose licences allow reuse; news site images stay behind sign-in.
const openImage = (image: ArticleImage | null) => (image && new URL(image.url).hostname.endsWith("wikimedia.org") ? image : undefined);

export async function visitorArticle(env: Env, id: string, native: LanguageCode) {
  const visitor = asVisitor(env);
  const [article, glosses] = await Promise.all([
    visitor.from("articles").select("*").eq("id", id).maybeSingle(),
    visitor.from("article_glosses").select("native, gloss").eq("article_id", id),
  ]);
  if (article.error) throw fail("visitor article read", article.error);
  if (glosses.error) throw fail("visitor gloss read", glosses.error);
  const row = article.data as ArticleRow | null;
  if (!row) return undefined;
  const stored = glosses.data as GlossRow[];
  const gloss = stored.find((g) => g.native === native) ?? stored.find((g) => g.native === "en");
  const shown = { ...row, image: openImage(row.image) ?? null };
  return { ...libraryArticle(shown, (gloss?.native as LanguageCode | undefined) ?? native, gloss?.gloss, undefined), row: shown };
}

export async function newestArticles(env: Env, limit: number): Promise<NewestEntry[]> {
  const { data, error } = await asVisitor(env)
    .from("articles")
    .select("id, target, level, topic, title, paragraphs, image, created_at")
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(1, limit), NEWEST_MAX));
  if (error) throw fail("newest articles read", error);
  return (data as Pick<ArticleRow, "id" | "target" | "level" | "topic" | "title" | "paragraphs" | "image" | "created_at">[]).map((row) => ({
    id: row.id,
    target: row.target,
    level: row.level,
    topic: row.topic,
    title: row.title,
    teaser: row.paragraphs[0]?.[0] ?? "",
    image: openImage(row.image),
    createdAt: iso(row.created_at),
  }));
}

export async function sitemapEntries(env: Env) {
  const { data, error } = await asVisitor(env)
    .from("articles")
    .select("id, created_at")
    .order("created_at", { ascending: false })
    .limit(SITEMAP_SIZE);
  if (error) throw fail("sitemap read", error);
  return (data as { id: string; created_at: string }[]).map((row) => ({ id: row.id, lastmod: iso(row.created_at) }));
}
