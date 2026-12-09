import { useEffect } from "react";
import type { Style } from "../shared/article";
import { LANGUAGES, type LanguageCode } from "../shared/languages";
import { de } from "./locales/de";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { it } from "./locales/it";
import type { Locale, Strings } from "./locales/locale";
import { nl } from "./locales/nl";
import { pl } from "./locales/pl";
import { pt } from "./locales/pt";
import { tr } from "./locales/tr";
import { uk } from "./locales/uk";

export type { GradeName, SignInError } from "./locales/locale";

export const LOCALES: Record<LanguageCode, Locale> = { en, nl, de, fr, es, it, pt, pl, tr, uk };

export function useStrings(lang: LanguageCode): Strings {
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return LOCALES[lang].strings;
}

export const voiceOf = (strings: Strings, style: Style) => (style === "hype-man" ? strings.voices.hype : strings.voices.calm);

export function deviceLanguage(): LanguageCode {
  const device = navigator.language.slice(0, 2).toLowerCase();
  return (Object.keys(LANGUAGES) as LanguageCode[]).find((code) => code === device) ?? "en";
}
