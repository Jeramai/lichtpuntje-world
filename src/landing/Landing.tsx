import { useEffect, useState } from "react";
import type { NewestEntry } from "../../shared/article";
import type { UiLanguage } from "../../shared/languages";
import { useStrings } from "../i18n";
import type { Navigate } from "../router";
import { Screen } from "../Screen";
import { fetchNewest } from "../visitor/visitor-api";
import { LANDING } from "./landing-copy";

export function Landing({ language, onStart, navigate }: { language: UiLanguage; onStart: () => void; navigate: Navigate }) {
  const t = useStrings(language);
  const copy = LANDING[language];
  const [newest, setNewest] = useState<NewestEntry[]>([]);

  useEffect(() => {
    void fetchNewest()
      .then(setNewest)
      .catch(() => undefined);
  }, []);
  const { sample } = copy;
  return (
    <Screen title={copy.title} action={{ label: copy.start, onClick: onStart }}>
      <p className="landing-lead">{copy.lead}</p>
      <p className="hint">{copy.proof}</p>
      <figure className="landing-sample">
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
          <ul className="shelf">
            {newest.map((entry) => (
              <li key={entry.id}>
                <a
                  className="entry"
                  href={`/article/${entry.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(`/article/${entry.id}`);
                  }}
                >
                  <span className="entry-text" lang="nl">
                    <span className="entry-topic">
                      {entry.level} · {t.topics[entry.topic]}
                    </span>
                    <span className="entry-title">{entry.title}</span>
                    <span className="entry-teaser">{entry.teaser}</span>
                  </span>
                  {entry.image && <img src={entry.image.url} alt="" loading="lazy" />}
                </a>
              </li>
            ))}
          </ul>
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
