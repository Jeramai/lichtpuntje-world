export const LANGUAGES = {
  en: { own: "English", english: "English" },
  nl: { own: "Nederlands", english: "Dutch" },
  de: { own: "Deutsch", english: "German" },
  fr: { own: "Français", english: "French" },
  es: { own: "Español", english: "Spanish" },
  it: { own: "Italiano", english: "Italian" },
  pt: { own: "Português", english: "Portuguese" },
  pl: { own: "Polski", english: "Polish" },
  tr: { own: "Türkçe", english: "Turkish" },
  uk: { own: "Українська", english: "Ukrainian" },
} as const;
export type LanguageCode = keyof typeof LANGUAGES;

export const TARGET_LANGUAGES = ["nl", "es"] as const satisfies readonly LanguageCode[];
export type TargetLanguage = (typeof TARGET_LANGUAGES)[number];
export const TARGET_LOCALES: Record<TargetLanguage, string> = { nl: "nl-NL", es: "es-ES" };

// Screen text exists only in these languages.
export const UI_LANGUAGES = ["nl", "en"] as const satisfies readonly LanguageCode[];
export type UiLanguage = (typeof UI_LANGUAGES)[number];

export const languageName = (code: LanguageCode) => LANGUAGES[code].english;
