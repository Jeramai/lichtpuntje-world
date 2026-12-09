import type { LanguageCode } from "../../shared/languages";
import { LOCALES, useStrings } from "../i18n";
import { cameFromApp, type Navigate } from "../router";
import { Screen } from "../Screen";
import { CONTACT } from "./contact";

export function PrivacyScreen({ language, navigate }: { language: LanguageCode; navigate: Navigate }) {
  const t = useStrings(language);
  const copy = LOCALES[language].privacy;
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));
  return (
    <Screen title={copy.title} back={{ label: t.back, onClick: back }}>
      <article className="privacy">
        {copy.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            <ul>
              {section.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
        <p>
          {copy.contact} <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>
        <p className="privacy-updated">{copy.updated}</p>
      </article>
    </Screen>
  );
}
