import type { ArticleImage } from "../shared/article";

type PageArticle = {
  id: string;
  target: string;
  level: string;
  title: string;
  paragraphs: string[][];
  source: { title: string; url: string };
  image: ArticleImage | null;
  created_at: string;
};

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const DESCRIPTION_CHARS = 160;

const describe = (article: PageArticle) => {
  const text = article.paragraphs.flat().join(" ");
  if (text.length <= DESCRIPTION_CHARS) return text;
  const cut = text.slice(0, DESCRIPTION_CHARS - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};

// The app replaces #root on its first render, so this text is for crawlers and the moment before the script runs.
export function articlePage(shell: string, article: PageArticle | undefined, url: string, indexable: boolean) {
  const robots = indexable && article ? "" : '<meta name="robots" content="noindex" />';
  if (!article) return shell.replace("</head>", `${robots}</head>`);
  const title = `${article.title} | Lichtpuntje`;
  const description = describe(article);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    inLanguage: article.target,
    datePublished: article.created_at,
    educationalLevel: `CEFR ${article.level}`,
    isBasedOn: article.source.url,
    ...(article.image ? { image: article.image.url } : {}),
  }).replace(/</g, "\\u003c");
  const head = [
    `<link rel="canonical" href="${escape(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${escape(article.title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    article.image ? `<meta property="og:image" content="${escape(article.image.url)}" />` : "",
    robots,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join("");
  const body = [
    `<article lang="${escape(article.target)}">`,
    `<h1>${escape(article.title)}</h1>`,
    ...article.paragraphs.map((p) => `<p>${escape(p.join(" "))}</p>`),
    `<p><a href="${escape(article.source.url)}" rel="nofollow">${escape(article.source.title)}</a></p>`,
    `</article>`,
  ].join("");
  return shell
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${escape(description)}" />`)
    .replace("</head>", `${head}</head>`)
    .replace(/<div id="root">[\s\S]*?<\/div>/, () => `<div id="root">${body}</div>`);
}

export function sitemap(origin: string, entries: { id: string; lastmod: string }[]) {
  const urls = entries.map((e) => `<url><loc>${escape(`${origin}/article/${e.id}`)}</loc><lastmod>${e.lastmod}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>\n`;
}

export const robots = (origin: string, indexable: boolean) =>
  indexable ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n";
