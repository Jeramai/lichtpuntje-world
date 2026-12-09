import type { Article, ArticleGloss, ArticleImage, ArticleText } from "./article";

export function assembleArticle(text: ArticleText, gloss: ArticleGloss, image?: ArticleImage): Article {
  let index = 0;
  return {
    ...text,
    image,
    titleTranslation: gloss.titleTranslation,
    paragraphs: text.paragraphs.map((p) => p.map((sentence) => ({ text: sentence, translation: gloss.translations[index++] ?? "" }))),
    glossary: gloss.glossary,
  };
}
