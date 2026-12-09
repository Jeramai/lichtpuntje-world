import { LENGTHS, LEVELS, STYLES, type Topic, type WritingProfile } from "./article";
import { isOneOf } from "./is-one-of";
import { LANGUAGES, TARGET_LANGUAGES, type UiLanguage } from "./languages";

export type AppProfile = WritingProfile & { topics: Topic[]; ui?: UiLanguage };

export function parseProfile(profile: unknown): WritingProfile | null {
  const p = (profile ?? {}) as Record<string, unknown>;
  if (
    !isOneOf(TARGET_LANGUAGES, p.target) ||
    !isOneOf(Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[], p.native) ||
    !isOneOf(LEVELS, p.level) ||
    !isOneOf(STYLES, p.style) ||
    !isOneOf(Object.keys(LENGTHS) as (keyof typeof LENGTHS)[], p.length)
  ) {
    return null;
  }
  return { target: p.target, native: p.native, level: p.level, style: p.style, length: p.length };
}
