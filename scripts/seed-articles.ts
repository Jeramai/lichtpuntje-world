import { randomUUID } from "node:crypto";
import { type ArticleRequest, LEVELS, TOPICS } from "../shared/article";
import { isOneOf } from "../shared/is-one-of";
import { asServer } from "../server/backend";
import { streamArticle } from "../server/content/create-article";
import { readEnv } from "../server/env";
import { storeArticle, storeGloss, storeImage, usedSources } from "../server/library";

// Usage: AMPLIFY_BACKEND_URL=<backend info -e <env>> GEMINI_API_KEY=... bun run seed A2,B1 [animals,music]
const env = readEnv();
const levels = (process.argv[2] ?? "").split(",").filter((level) => isOneOf(LEVELS, level));
const topics = process.argv[3] ? process.argv[3].split(",").filter((topic) => isOneOf(TOPICS, topic)) : [...TOPICS];
if (!env.AMPLIFY_BACKEND_URL || !env.GEMINI_API_KEY || !levels.length || !topics.length) {
  console.error("Set AMPLIFY_BACKEND_URL and GEMINI_API_KEY, and pass levels such as A2,B1.");
  process.exit(1);
}

for (const level of levels) {
  const skipUrls = await usedSources(asServer(env), "nl", level);
  for (const topic of topics) {
    const req: ArticleRequest = {
      topic,
      profile: { target: "nl", native: "en", level, style: "neutral", length: "medium" },
      skipUrls,
    };
    const id = randomUUID();
    try {
      for await (const { event } of streamArticle(env.GEMINI_API_KEY, req, id)) {
        if (event.type === "text") {
          await storeArticle(env, id, null, event.article);
          skipUrls.push(event.article.source.url);
          console.log(level, topic, event.article.title);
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
