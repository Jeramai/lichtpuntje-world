import { randomUUID } from "node:crypto";
import { type ArticleRequest, LEVELS, TOPICS } from "../shared/article";
import { isOneOf } from "../shared/is-one-of";
import { TARGET_LANGUAGES } from "../shared/languages";
import { asServer } from "../server/backend";
import { streamArticle } from "../server/content/create-article";
import { glossArticle } from "../server/content/gloss";
import { readEnv } from "../server/env";
import { type ArticleRow, storeArticle, storeGloss, storeImage, usedSources } from "../server/library";

// Usage: AMPLIFY_BACKEND_URL=<backend info -e <env>> GEMINI_API_KEY=... bun run seed es A2,B1 [animals,music]
// Or `bun run seed glosses`: adds English word help to every article that has none.
const env = readEnv();
if (process.argv[2] === "glosses") {
  await fillGlosses();
  process.exit(0);
}
const target = process.argv[2];
const levels = (process.argv[3] ?? "").split(",").filter((level) => isOneOf(LEVELS, level));
const topics = process.argv[4] ? process.argv[4].split(",").filter((topic) => isOneOf(TOPICS, topic)) : [...TOPICS];
if (!env.AMPLIFY_BACKEND_URL || !env.GEMINI_API_KEY || !isOneOf(TARGET_LANGUAGES, target) || !levels.length || !topics.length) {
  console.error("Set AMPLIFY_BACKEND_URL and GEMINI_API_KEY, and pass a language and levels such as es A2,B1.");
  process.exit(1);
}

for (const level of levels) {
  const skipUrls = await usedSources(asServer(env), target, level);
  for (const topic of topics) {
    const req: ArticleRequest = {
      topic,
      profile: { target, native: "en", level, style: "neutral", length: "medium" },
      skipUrls,
    };
    const id = randomUUID();
    try {
      for await (const { event } of streamArticle(env.GEMINI_API_KEY, req, id)) {
        if (event.type === "text") {
          await storeArticle(env, id, null, event.article);
          skipUrls.push(event.article.source.url);
          console.log(target, level, topic, event.article.title);
        }
        if (event.type === "image") await storeImage(env, id, event.image);
        if (event.type === "gloss") {
          const { type: _, ...gloss } = event;
          await storeGloss(env, id, "en", gloss);
        }
      }
    } catch (error) {
      console.error(level, topic, "failed:", error instanceof Error ? error.message : error);
    }
  }
}

async function fillGlosses() {
  const { data, error } = await asServer(env)
    .from("articles")
    .select("id, target, level, style, length, title, paragraphs, article_glosses(native)");
  if (error) throw new Error(`articles read failed: ${error.code} ${error.message}`);
  type Row = Pick<ArticleRow, "id" | "target" | "level" | "style" | "length" | "title" | "paragraphs"> & {
    article_glosses: { native: string }[];
  };
  for (const row of (data as unknown as Row[]).filter((r) => !r.article_glosses.some((g) => g.native === "en"))) {
    const profile = { target: row.target, native: "en" as const, level: row.level, style: row.style, length: row.length };
    const gloss = await glossArticle(env.GEMINI_API_KEY, profile, { title: row.title, imageQuery: "", paragraphs: row.paragraphs }).catch(
      (failure: unknown) => console.error(row.title, "failed:", failure instanceof Error ? failure.message : failure),
    );
    if (gloss) {
      await storeGloss(env, row.id, "en", gloss.data);
      console.log("glossed", row.level, row.title);
    }
  }
}
