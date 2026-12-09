import { type ChangeEvent, useEffect, useState } from "react";
import { LANGUAGES } from "../shared/languages";
import { deleteAccount, signOut } from "./account";
import { backupFile, restoreBackup, shareFile } from "./backup";
import { useStrings } from "./i18n";
import { levelName, type SettingChoice } from "./onboarding/ProfileOptions";
import { pushSupport } from "./push";
import { REMINDER_KINDS } from "../shared/reminder";
import { loadReminder } from "./reminder";
import { cameFromApp, type Navigate } from "./router";
import { Screen } from "./Screen";
import { appLanguage, type Profile } from "./session";

type Row = { label: string; value?: string; onClick: () => void; disabled?: boolean };

export function SettingsScreen({ profile, navigate }: { profile: Profile; navigate: Navigate }) {
  const t = useStrings(appLanguage(profile));
  const [file, setFile] = useState<File>();
  const [failed, setFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [picker, setPicker] = useState<HTMLInputElement | null>(null);
  const [deleting, setDeleting] = useState<"ask" | "busy" | "failed" | null>(null);
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));

  useEffect(() => {
    backupFile(profile)
      .then(setFile)
      .catch(() => setSaveFailed(true));
  }, [profile]);

  const restore = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    setFailed(false);
    restoreBackup(chosen)
      .then((restored) => (restored ? window.location.replace("/") : setFailed(true)))
      .catch(() => setFailed(true));
  };

  const values: Record<SettingChoice, string> = {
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
    { label: t.saveBackup, onClick: () => file && shareFile(file), disabled: !file },
    { label: t.restoreBackup, onClick: () => picker?.click() },
    { label: t.privacy, onClick: () => navigate("/privacy") },
  ];

  const confirmDelete = () => {
    setDeleting("busy");
    deleteAccount().catch(() => setDeleting("failed"));
  };

  return (
    <Screen title={t.settingsTitle} back={{ label: t.back, onClick: back }}>
      <ul className="options">
        {rows.map((row) => (
          <li key={row.label}>
            <button type="button" className="option" onClick={row.onClick} disabled={row.disabled}>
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
      <input ref={setPicker} type="file" accept="application/json,.json" hidden onChange={restore} />
      {saveFailed && <p className="hint">{t.backupFailed}</p>}
      {failed && <p className="hint">{t.notABackup}</p>}
      <div className="account-actions">
        <button type="button" className="bare" onClick={() => void signOut()}>
          {t.signOut}
        </button>
        {deleting ? (
          <>
            <p className="hint">{deleting === "failed" ? t.deleteFailed : t.deleteWarning}</p>
            <button type="button" className="bare danger" disabled={deleting === "busy"} onClick={confirmDelete}>
              {t.deleteConfirm}
            </button>
          </>
        ) : (
          <button type="button" className="bare" onClick={() => setDeleting("ask")}>
            {t.deleteAccount}
          </button>
        )}
      </div>
    </Screen>
  );
}
