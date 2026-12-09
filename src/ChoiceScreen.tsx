import { useEffect, useRef } from "react";
import { useStrings } from "./i18n";
import { CHOSEN_PAUSE_MS, choiceTitle, ProfileOptions, type SettingChoice } from "./onboarding/ProfileOptions";
import { cameFromApp, type Navigate } from "./router";
import { Screen } from "./Screen";
import { appLanguage, type Profile } from "./session";

type Props = { choice: SettingChoice; profile: Profile; onProfile: (profile: Profile) => void; navigate: Navigate };

export function ChoiceScreen({ choice, profile, onProfile, navigate }: Props) {
  const t = useStrings(appLanguage(profile));
  const leaving = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(leaving.current), []);
  const back = () => {
    window.clearTimeout(leaving.current);
    if (cameFromApp()) window.history.back();
    else navigate("/settings", { replace: true });
  };
  const change = (next: Profile) => {
    onProfile(next);
    if (choice === "topics") return;
    window.clearTimeout(leaving.current);
    leaving.current = window.setTimeout(back, CHOSEN_PAUSE_MS);
  };
  return (
    <Screen title={choiceTitle(t, choice)} back={{ label: t.back, onClick: back }}>
      <ProfileOptions choice={choice} t={t} profile={profile} onChange={change} />
    </Screen>
  );
}
