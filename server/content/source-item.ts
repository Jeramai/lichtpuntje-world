export type SourceItem = { title: string; summary: string; url: string };

export const USER_AGENT = "Lichtpuntje/0.1 (language-learning app)";

export const SOURCE_TIMEOUT_MS = 8000;

export const MAX_SOURCE_CHARS = 6000;

export const sourceFetchInit = () => ({
  headers: { "user-agent": USER_AGENT },
  signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS),
});

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function cleanText(raw: string) {
  const stripTags = (s: string) => s.replace(/<[^>]+>/g, " ");
  const decoded = stripTags(raw.replace(/<!\[CDATA\[|\]\]>/g, ""))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/g, (m, name: string) => ENTITIES[name] ?? m);
  return stripTags(decoded).replace(/\s+/g, " ").trim();
}
