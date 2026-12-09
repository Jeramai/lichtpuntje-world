import { useEffect, useState } from "react";
import type { NewestEntry } from "../../shared/article";
import type { LanguageCode } from "../../shared/languages";
import { LOCALES, useStrings } from "../i18n";
import type { Navigate } from "../router";
import { Screen } from "../Screen";
import { NewestList } from "../visitor/NewestList";
import { fetchNewest } from "../visitor/visitor-api";

const LANDING_SIZE = 3;

export function Landing({ language, onStart, navigate }: { language: LanguageCode; onStart: () => void; navigate: Navigate }) {
  const t = useStrings(language);
  const copy = LOCALES[language].landing;
  const [newest, setNewest] = useState<NewestEntry[]>([]);

  useEffect(() => {
    void fetchNewest(LANDING_SIZE)
      .then(setNewest)
      .catch(() => undefined);
  }, []);
  const { sample } = copy;
  return (
    <Screen title={copy.title} action={{ label: copy.start, onClick: onStart }}>
      <p className="landing-lead">{copy.lead}</p>
      <p className="hint">{copy.proof}</p>
      <figure className="landing-sample" lang={sample.lang}>
        <span className="landing-sample-title">{sample.title}</span>
        <span className="landing-sample-text">
          {sample.before}
          <mark>{sample.word}</mark>
          {sample.after}
        </span>
        <span className="landing-sample-gloss">
          {sample.word} <span aria-hidden="true">&rarr;</span> {sample.gloss}
        </span>
      </figure>
      {newest.length > 0 && (
        <section className="landing-section">
          <h2>{copy.newestHeading}</h2>
          <NewestList entries={newest} t={t} navigate={navigate} />
          <a
            className="text-link read-more"
            href="/library"
            onClick={(event) => {
              event.preventDefault();
              navigate("/library");
            }}
          >
            {copy.readMore}
          </a>
        </section>
      )}
      <section className="landing-section">
        <h2>{copy.stepsHeading}</h2>
        <ol className="steps">
          {copy.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section className="landing-section">
        <h2>{copy.faqHeading}</h2>
        {copy.faq.map((item) => (
          <details key={item.question} className="landing-faq">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>
      <footer className="landing-footer">
        <a
          href="/privacy"
          onClick={(event) => {
            event.preventDefault();
            navigate("/privacy");
          }}
        >
          {copy.privacy}
        </a>
      </footer>
    </Screen>
  );
}
