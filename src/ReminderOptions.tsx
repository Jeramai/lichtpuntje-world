import { useState } from "react";
import { REMINDER_TIMES, type ReminderKind } from "../shared/reminder";
import type { useStrings } from "./i18n";
import { OptionList } from "./onboarding/OptionList";
import { chooseReminder, loadReminder, type ReminderChoice } from "./reminder";

type Props = { kind: ReminderKind; t: ReturnType<typeof useStrings>; onChosen: () => void };

export function ReminderOptions({ kind, t, onChosen }: Props) {
  const [selected, setSelected] = useState(() => loadReminder(kind));
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const choose = (choice: ReminderChoice) => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    chooseReminder(kind, choice)
      .then(() => {
        setSelected(choice);
        onChosen();
      })
      .catch(() => setFailed(true))
      .finally(() => setBusy(false));
  };

  return (
    <>
      <OptionList
        label={t.reminderTitles[kind].join(" ")}
        options={[...REMINDER_TIMES[kind].map((time) => ({ value: time, label: time })), { value: "off" as const, label: t.reminderOff }]}
        selected={[selected]}
        onToggle={choose}
      />
      {failed && <p className="hint">{t.reminderFailed}</p>}
    </>
  );
}
