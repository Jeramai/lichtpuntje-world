import type { ReactNode } from "react";
import { LENGTHS, LEVELS, type Length, STYLES, type Style, type Topic, TOPICS } from "../../shared/article";
import { LANGUAGES, type LanguageCode, TARGET_LANGUAGES, type TargetLanguage, UI_LANGUAGES } from "../../shared/languages";
import type { useStrings } from "../i18n";
import { appLanguage, type Profile } from "../session";
import { OptionList } from "./OptionList";

type Strings = ReturnType<typeof useStrings>;

export type ProfileChoice = "target" | "language" | "app" | "level" | "style" | "length" | "topics";
export const SETTING_CHOICES = ["target", "app", "level", "style", "length", "topics"] as const;
export type SettingChoice = (typeof SETTING_CHOICES)[number];

export const CHOSEN_PAUSE_MS = 180;
const nativeOptions = (target: TargetLanguage) => (Object.keys(LANGUAGES) as LanguageCode[]).filter((code) => code !== target);

const STYLE_SAMPLES: Record<TargetLanguage, Record<Style, string>> = {
  nl: {
    relaxed: "Vandaag lezen we rustig over iets moois.",
    neutral: "Onderzoekers hebben een nieuwe ontdekking gedaan.",
    playful: "Raad eens wat die slimme kraaien nu weer doen?",
    "hype-man": "Dit is echt geweldig nieuws, let goed op!",
  },
  es: {
    relaxed: "Hoy leemos con calma sobre algo bonito.",
    neutral: "Unos investigadores han hecho un nuevo descubrimiento.",
    playful: "¿Adivinas qué hacen ahora esos cuervos tan listos?",
    "hype-man": "¡Es una noticia increíble, presta atención!",
  },
};

export const choiceTitle = (t: Strings, choice: ProfileChoice) =>
  ({
    target: t.targetTitle,
    language: t.languageTitle,
    app: t.appTitle,
    level: t.levelTitle,
    style: t.styleTitle,
    length: t.lengthTitle,
    topics: t.topicsTitle,
  })[choice];

export const levelName = (t: Strings, profile: Profile) => `${t.levels[profile.level]} (${profile.level})`;

type Props = { choice: ProfileChoice; t: Strings; profile: Profile; onChange: (profile: Profile) => void; onboarding?: boolean };

export function ProfileOptions({ choice, t, profile, onChange, onboarding = false }: Props) {
  const label = choiceTitle(t, choice).join(" ");
  const pick =
    <K extends keyof Profile>(key: K) =>
    (value: Profile[K]) =>
      onChange({ ...profile, [key]: value });
  const toggleTopic = (topic: Topic) =>
    onChange({
      ...profile,
      topics: profile.topics.includes(topic) ? profile.topics.filter((x) => x !== topic) : [...profile.topics, topic],
    });

  // A new target never changes the screens a reader already sees, and needs a native language to translate into.
  const pickTarget = (target: TargetLanguage) =>
    onChange({
      ...profile,
      target,
      native: profile.native === target ? "en" : profile.native,
      ui: onboarding ? profile.ui : appLanguage(profile),
    });

  const lists: Record<ProfileChoice, () => ReactNode> = {
    target: () => (
      <OptionList
        label={label}
        options={TARGET_LANGUAGES.filter((code) => onboarding || code !== profile.native).map((code) => ({
          value: code,
          label: LANGUAGES[code].own,
        }))}
        selected={[profile.target]}
        onToggle={pickTarget}
      />
    ),
    language: () => (
      <OptionList
        label={label}
        options={nativeOptions(profile.target).map((code) => ({ value: code, label: LANGUAGES[code].own }))}
        selected={[profile.native]}
        onToggle={pick("native")}
      />
    ),
    app: () => (
      <OptionList
        label={label}
        options={UI_LANGUAGES.map((code) => ({ value: code, label: LANGUAGES[code].own }))}
        selected={[appLanguage(profile)]}
        onToggle={pick("ui")}
      />
    ),
    level: () => (
      <OptionList
        label={label}
        options={LEVELS.map((level) => ({ value: level, label: level, sub: t.levels[level] }))}
        selected={[profile.level]}
        onToggle={pick("level")}
      />
    ),
    style: () => (
      <OptionList
        label={label}
        options={STYLES.map((style) => ({ value: style, label: t.styles[style], sample: STYLE_SAMPLES[profile.target][style] }))}
        sampleLang={profile.target}
        selected={[profile.style]}
        onToggle={pick("style")}
      />
    ),
    length: () => (
      <OptionList
        label={label}
        options={(Object.keys(LENGTHS) as Length[]).map((length) => ({
          value: length,
          label: t.lengths[length],
          sub: t.words(LENGTHS[length]),
        }))}
        selected={[profile.length]}
        onToggle={pick("length")}
      />
    ),
    topics: () => (
      <OptionList
        multiple
        label={label}
        options={TOPICS.map((topic) => ({ value: topic, label: t.topics[topic] }))}
        selected={profile.topics}
        onToggle={toggleTopic}
      />
    ),
  };
  return lists[choice]();
}
