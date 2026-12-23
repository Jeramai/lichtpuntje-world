import { parse } from "node-html-parser";
import { MAX_SOURCE_CHARS, SOURCE_TIMEOUT_MS, USER_AGENT } from "./source-item";

const MAX_BYTES = 2_000_000;
const MIN_PARAGRAPH_CHARS = 60;
const GENERIC_IMAGE = /default|logo|placeholder|fallback/i;

export type Page = { text: string; imageUrl?: string; siteName?: string };

// Stops the download at MAX_BYTES; the HTML read so far is still parsed.
async function readCapped(res: Response) {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    html += decoder.decode(value, { stream: true });
  }
  await reader.cancel().catch(() => undefined);
  return html + decoder.decode();
}

export async function readPage(url: string): Promise<Page> {
  const res = await fetch(url, { headers: { "user-agent": USER_AGENT }, signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS) });
  if (!res.ok) return { text: "" };
  const root = parse(await readCapped(res));
  const meta: Record<string, string> = {};
  for (const el of root.querySelectorAll("meta")) {
    const name = el.getAttribute("property") ?? el.getAttribute("name");
    const content = el.getAttribute("content");
    if (name && content) meta[name] = content;
  }
  const paragraphs: string[] = [];
  let chars = 0;
  for (const el of root.querySelectorAll("p")) {
    if (chars >= MAX_SOURCE_CHARS) break;
    const text = el.textContent.replace(/\s+/g, " ").trim();
    if (text.length < MIN_PARAGRAPH_CHARS) continue;
    paragraphs.push(text);
    chars += text.length;
  }
  const image = meta["og:image"] ?? meta["twitter:image"];
  return {
    text: paragraphs.join("\n").slice(0, MAX_SOURCE_CHARS),
    imageUrl: image?.startsWith("http") && !GENERIC_IMAGE.test(image) ? image : undefined,
    siteName: meta["og:site_name"],
  };
}
