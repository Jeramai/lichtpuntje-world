import type { LanguageCode } from "../../shared/languages";
import { useStrings } from "../i18n";
import { Screen } from "../Screen";

function ShareIcon() {
  return (
    <svg className="share" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 10H6v11h12V10h-2" />
    </svg>
  );
}

export function HomeScreenSteps({ language }: { language: LanguageCode }) {
  const t = useStrings(language);
  const [share, add, open] = t.homeScreenSteps;
  return (
    <Screen title={t.homeScreenTitle}>
      <ol className="steps">
        <li>
          {share} <ShareIcon />
        </li>
        <li>{add}</li>
        <li>{open}</li>
      </ol>
    </Screen>
  );
}
