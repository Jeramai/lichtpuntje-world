import type { LibraryArticle, NewestEntry } from "../../shared/article";
import { LANGUAGES, type LanguageCode } from "../../shared/languages";
import { isOneOf } from "../../shared/is-one-of";

const LANGUAGE_CODES = Object.keys(LANGUAGES) as LanguageCode[];

const visitorNative = (): LanguageCode => {
  const code = navigator.language.slice(0, 2);
  return isOneOf(LANGUAGE_CODES, code) ? code : "en";
};

export async function fetchVisitorArticle(id: string) {
  const res = await fetch(`/api/public/article/${id}?native=${visitorNative()}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`article ${id} failed: ${res.status}`);
  return (await res.json()) as LibraryArticle;
}

export async function fetchNewest(limit: number) {
  const res = await fetch(`/api/public/articles?limit=${limit}`);
  if (!res.ok) throw new Error(`newest articles failed: ${res.status}`);
  return (await res.json()) as NewestEntry[];
}
