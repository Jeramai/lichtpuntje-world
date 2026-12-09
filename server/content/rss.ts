import { cleanText, type SourceItem, sourceFetchInit } from "./source-item";

const MAX_ITEMS_PER_FEED = 15;
const ITEM_END = "</item>";

function tag(item: string, name: string) {
  const match = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return match?.[1] ? cleanText(match[1]) : "";
}

// Feeds can be hundreds of KB; reading stops once enough items arrived, which keeps CPU low.
async function readFirstItems(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let xml = "";
  let items = 0;
  let scanFrom = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    xml += decoder.decode(value, { stream: true });
    for (let at = xml.indexOf(ITEM_END, scanFrom); at !== -1; at = xml.indexOf(ITEM_END, scanFrom)) {
      items++;
      scanFrom = at + ITEM_END.length;
    }
    if (items >= MAX_ITEMS_PER_FEED) {
      await reader.cancel();
      break;
    }
  }
  return xml;
}

export async function readFeed(url: string): Promise<SourceItem[]> {
  const res = await fetch(url, sourceFetchInit());
  if (!res.ok || !res.body) return [];
  const xml = await readFirstItems(res.body);
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)]
    .slice(0, MAX_ITEMS_PER_FEED)
    .map(([item]) => ({ title: tag(item, "title"), summary: tag(item, "description").slice(0, 400), url: tag(item, "link") }))
    .filter((item) => item.title && item.url.startsWith("http"));
}
