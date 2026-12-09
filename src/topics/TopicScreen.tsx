import { useStrings } from "../i18n";
import { cameFromApp, type Navigate } from "../router";
import { Screen } from "../Screen";
import { appLanguage, type Profile } from "../session";
import { useStreak } from "../useStreak";
import { TopicOptions } from "./TopicOptions";

export function TopicScreen({ profile, navigate }: { profile: Profile; navigate: Navigate }) {
  const t = useStrings(appLanguage(profile));
  const streak = useStreak();
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));

  return (
    <Screen
      title={t.todayTitle}
      back={{ label: t.back, onClick: back }}
      progress={streak?.streak ? t.streakDays(streak.streak) : undefined}
    >
      <TopicOptions profile={profile} t={t} navigate={navigate} />
    </Screen>
  );
}
