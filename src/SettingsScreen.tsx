import { LANGUAGES } from "../shared/languages";
import { AccountOptions } from "./AccountOptions";
import { useStrings } from "./i18n";
import { levelName, type SettingChoice } from "./onboarding/ProfileOptions";
import { pushSupport } from "./push";
import { REMINDER_KINDS } from "../shared/reminder";
import { loadReminder } from "./reminder";
import { cameFromApp, type Navigate } from "./router";
import { Screen } from "./Screen";
import { appLanguage, type Profile } from "./session";

type Row = { label: string; value?: string; onClick: () => void };

export function SettingsScreen({ profile, navigate }: { profile: Profile; navigate: Navigate }) {
  const t = useStrings(appLanguage(profile));
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));

  const values: Record<SettingChoice, string> = {
    target: LANGUAGES[profile.target].own,
    app: LANGUAGES[appLanguage(profile)].own,
    level: levelName(t, profile),
    style: t.styles[profile.style],
    length: t.lengths[profile.length],
    topics: profile.topics.map((topic) => t.topics[topic]).join(", "),
  };
  const rows: Row[] = [
    ...(Object.keys(values) as SettingChoice[]).map((choice) => ({
      label: t.choiceNames[choice],
      value: values[choice],
      onClick: () => navigate(`/settings/${choice}`),
    })),
    ...(pushSupport() === "ok" ? REMINDER_KINDS : []).map((kind) => {
      const choice = loadReminder(kind);
      return {
        label: t.reminderNames[kind],
        value: choice === "off" ? t.reminderOff : choice,
        onClick: () => navigate(`/reminder/${kind}`),
      };
    }),
    { label: t.privacy, onClick: () => navigate("/privacy") },
  ];

  return (
    <Screen title={t.settingsTitle} back={{ label: t.back, onClick: back }}>
      <ul className="options">
        {rows.map((row) => (
          <li key={row.label}>
            <button type="button" className="option" onClick={row.onClick}>
              <span className="option-text">
                <span className="option-label">{row.label}</span>
                {row.value && <span className="option-sub">{row.value}</span>}
              </span>
              <span className="mark" aria-hidden="true">
                &rarr;
              </span>
            </button>
          </li>
        ))}
      </ul>
      <AccountOptions t={t} />
    </Screen>
  );
}
