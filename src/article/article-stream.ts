import type { ArticleEvent, ArticleGloss, ArticleRequest, ArticleText, WritingProfile } from "../../shared/article";
import { api } from "../api";

export class DailyLimitError extends Error {}

export async function readArticleEvents(req: ArticleRequest, onEvent: (event: ArticleEvent) => void) {
  const res = await api("/api/article", { method: "POST", body: JSON.stringify(req) });
  if (res.status === 429) throw new DailyLimitError("daily limit");
  if (!res.ok || !res.body) throw new Error(`Article request failed: ${res.status}`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value;
    for (let end = buffer.indexOf("\n"); end !== -1; end = buffer.indexOf("\n")) {
      const line = buffer.slice(0, end).trim();
      buffer = buffer.slice(end + 1);
      if (line) onEvent(JSON.parse(line) as ArticleEvent);
    }
  }
}

export async function requestGloss(profile: WritingProfile, articleId: string, text: ArticleText): Promise<ArticleGloss> {
  const res = await api("/api/article/gloss", {
    method: "POST",
    body: JSON.stringify({ profile, articleId, title: text.title, paragraphs: text.paragraphs }),
  });
  if (!res.ok) throw new Error(`Gloss request failed: ${res.status}`);
  return (await res.json()) as ArticleGloss;
}
