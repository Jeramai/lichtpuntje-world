import type { UiLanguage } from "../../shared/languages";
import { useStrings } from "../i18n";
import { cameFromApp, type Navigate } from "../router";
import { Screen } from "../Screen";
import { CONTACT, PRIVACY } from "./privacy-copy";

export function PrivacyScreen({ language, navigate }: { language: UiLanguage; navigate: Navigate }) {
  const t = useStrings(language);
  const copy = PRIVACY[language];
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
