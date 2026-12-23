import { cleanText, MAX_SOURCE_CHARS, type SourceItem, sourceFetchInit } from "./source-item";

const API = "https://en.wikipedia.org/w/api.php";

export async function readDidYouKnow(): Promise<SourceItem[]> {
  const params = new URLSearchParams({
    action: "parse",
    page: "Template:Did_you_know",
    prop: "text",
    format: "json",
    formatversion: "2",
  });
  const res = await fetch(`${API}?${params}`, sourceFetchInit());
  if (!res.ok) return [];
  const html = ((await res.json()) as { parse?: { text?: string } }).parse?.text ?? "";
  return [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
    .map(([, hook = ""]) => ({ hook, link: hook.match(/<b>\s*<a href="\/wiki\/([^"]+)"/)?.[1] }))
    .filter(({ hook, link }) => link && hook.includes("that"))
    .map(({ hook, link }) => ({
      title: cleanText(hook),
      summary: "",
      url: `https://en.wikipedia.org/wiki/${link}`,
    }));
}

const IMAGE_WIDTH = "1200";

type QueryPage = { title?: string; extract?: string; thumbnail?: { source: string }; pageprops?: { disambiguation?: string } };

async function query(params: Record<string, string>) {
  const search = new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params });
  const res = await fetch(`${API}?${search}`, sourceFetchInit());
  if (!res.ok) return undefined;
  return ((await res.json()) as { query?: { pages?: QueryPage[] } }).query?.pages?.[0];
}

// `exchars` stops at 1200, so the whole text is asked for and cut here.
export async function readWikipediaArticle(url: string) {
  const page = await query({
    titles: decodeURIComponent(url.split("/wiki/")[1] ?? ""),
    prop: "extracts|pageimages",
    explaintext: "1",
    pithumbsize: IMAGE_WIDTH,
  });
  return { text: (page?.extract ?? "").slice(0, MAX_SOURCE_CHARS), imageUrl: page?.thumbnail?.source };
}

export async function findWikipediaPage(subject: string, minChars: number): Promise<SourceItem | undefined> {
  const page = await query({
    generator: "search",
    gsrsearch: subject,
    gsrlimit: "1",
    prop: "extracts|pageprops",
    explaintext: "1",
    exchars: String(minChars * 2),
  });
  if (!page?.title || page.pageprops?.disambiguation !== undefined || (page.extract ?? "").length < minChars) return undefined;
  return { title: page.title, summary: "", url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}` };
}

export async function findWikipediaImage(subject: string) {
  const page = await query({
    generator: "search",
    gsrsearch: subject,
    gsrlimit: "1",
    prop: "pageimages",
    pithumbsize: IMAGE_WIDTH,
  });
  if (!page?.thumbnail || !page.title) return undefined;
  return {
    url: page.thumbnail.source,
    link: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
  };
}
