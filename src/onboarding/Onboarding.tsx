import { useState } from "react";
import type { Level } from "../../shared/article";
import { LANGUAGES, type LanguageCode, TARGET_LANGUAGES } from "../../shared/languages";
import { useStrings } from "../i18n";
import { pushSupport } from "../push";
import { ReminderOptions } from "../ReminderOptions";
import type { Profile } from "../session";
import { CHOSEN_PAUSE_MS, choiceTitle, ProfileOptions } from "./ProfileOptions";
import { Screen } from "../Screen";

const ALL_STEPS = ["target", "language", "level", "style", "length", "topics", "reminder"] as const;
type Step = (typeof ALL_STEPS)[number];
const BEGINNER_LEVELS: readonly Level[] = ["A1", "A2"];
const STEPS = ALL_STEPS.filter((step) => step !== "reminder" || pushSupport() === "ok");

function defaultNative(): LanguageCode {
  const device = navigator.language.slice(0, 2).toLowerCase();
  return (Object.keys(LANGUAGES) as LanguageCode[]).find((code) => code === device) ?? "en";
}

export function Onboarding({ onDone }: { onDone: (profile: Profile) => void }) {
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState<Profile>(() => ({
    target: TARGET_LANGUAGES[0],
    native: defaultNative(),
    level: "B1",
    style: "relaxed",
    length: "medium",
    topics: [],
  }));
  const t = useStrings(draft.native);
  const step: Step = STEPS[index] ?? "target";

  const go = (to: number) => {
    window.scrollTo(0, 0);
    if (to < STEPS.length) setIndex(to);
    else onDone(BEGINNER_LEVELS.includes(draft.level) && draft.target === "nl" ? { ...draft, ui: "en" } : draft);
  };

  const change = (next: Profile) => {
    setDraft(next);
    if (step !== "topics") window.setTimeout(() => go(index + 1), CHOSEN_PAUSE_MS);
  };

  const title = step === "reminder" ? t.reminderTitles.morning : choiceTitle(t, step);
  const list =
    step === "reminder" ? (
      <ReminderOptions kind="morning" t={t} onChosen={() => go(index + 1)} />
    ) : (
      <ProfileOptions onboarding choice={step} t={t} profile={draft} onChange={change} />
    );
  const last = index === STEPS.length - 1;

  return (
    <Screen
      title={title}
      progress={`${index + 1} / ${STEPS.length}`}
      back={index > 0 ? { label: t.back, onClick: () => go(index - 1) } : undefined}
      action={step === "topics" ? { label: last ? t.done : t.next, onClick: () => go(index + 1) } : undefined}
    >
      {list}
    </Screen>
  );
}
