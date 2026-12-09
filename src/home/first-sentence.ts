import type { StoredArticle } from "../db";

export const firstSentence = (article: StoredArticle) => article.paragraphs[0]?.[0]?.text ?? "";
