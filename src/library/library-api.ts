import type { ArticleGloss, Level, LibraryArticle, ShelfEntry } from "../../shared/article";
import { assembleArticle } from "../../shared/assemble-article";
import type { LanguageCode, TargetLanguage } from "../../shared/languages";
import { api } from "../api";
import { getArticle, putArticle, type StoredArticle } from "../db";

export const EMPTY_GLOSS: ArticleGloss = { titleTranslation: "", translations: [], glossary: [] };

async function json<T>(path: string): Promise<T> {
  const res = await api(path);
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  return (await res.json()) as T;
}

export const storedFrom = (copy: LibraryArticle): StoredArticle => ({
  ...assembleArticle(copy.article, copy.gloss ?? EMPTY_GLOSS, copy.image),
  id: copy.id,
  complete: Boolean(copy.gloss),
  liked: copy.liked,
  feel: copy.feel,
  followUpOf: copy.followUpOf,
});

export async function fetchCopy(id: string, native: LanguageCode) {
  const res = await api(`/api/article/${id}?native=${native}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`article ${id} failed: ${res.status}`);
  return (await res.json()) as LibraryArticle;
}

export const fetchShelf = (target: TargetLanguage, level: Level) => json<ShelfEntry[]>(`/api/library?target=${target}&level=${level}`);

export const fetchDays = () => json<string[]>("/api/days");

export const postDay = () => api("/api/days", { method: "POST" });

export const postRead = (id: string) => api(`/api/article/${id}/read`, { method: "POST" });

export const putMarks = (id: string, article: Pick<StoredArticle, "liked" | "feel">) =>
  api(`/api/article/${id}/marks`, { method: "PUT", body: JSON.stringify({ liked: Boolean(article.liked), feel: article.feel ?? null }) });

// The server copy wins for marks; a complete local copy keeps its glossary.
export async function syncHistory(native: LanguageCode) {
  for (const copy of await json<LibraryArticle[]>(`/api/history?native=${native}`)) {
    const local = await getArticle(copy.id);
    const remote = storedFrom(copy);
    if (!local || local.profile.native !== native || (!local.complete && remote.complete)) await putArticle(remote);
    else if (Boolean(local.liked) !== Boolean(remote.liked) || local.feel !== remote.feel)
      await putArticle({ ...local, liked: remote.liked, feel: remote.feel });
  }
}
