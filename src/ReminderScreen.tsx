import type { ReminderKind } from "../shared/reminder";
import { useStrings } from "./i18n";
import { ReminderOptions } from "./ReminderOptions";
import { cameFromApp, type Navigate } from "./router";
import { Screen } from "./Screen";
import { appLanguage, type Profile } from "./session";

type Props = { kind: ReminderKind; profile: Profile; navigate: Navigate };

export function ReminderScreen({ kind, profile, navigate }: Props) {
  const t = useStrings(appLanguage(profile));
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));
  return (
    <Screen title={t.reminderTitles[kind]} back={{ label: t.back, onClick: back }}>
      <ReminderOptions kind={kind} t={t} onChosen={back} />
    </Screen>
  );
}
