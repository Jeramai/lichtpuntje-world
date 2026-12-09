import type { NewestEntry } from "../../shared/article";
import { LANGUAGES } from "../../shared/languages";
import type { useStrings } from "../i18n";
import type { Navigate } from "../router";

type Props = { entries: NewestEntry[]; t: ReturnType<typeof useStrings>; navigate: Navigate };

export function NewestList({ entries, t, navigate }: Props) {
  return (
    <ul className="shelf">
      {entries.map((entry) => (
        <li key={entry.id}>
          <a
            className="entry"
            href={`/article/${entry.id}`}
            onClick={(event) => {
              event.preventDefault();
              navigate(`/article/${entry.id}`);
            }}
          >
            <span className="entry-text" lang={entry.target}>
              <span className="entry-topic">
                {LANGUAGES[entry.target].own} · {entry.level} · {t.topics[entry.topic]}
              </span>
              <span className="entry-title">{entry.title}</span>
              <span className="entry-teaser">{entry.teaser}</span>
            </span>
            {entry.image && <img src={entry.image.url} alt="" loading="lazy" />}
          </a>
        </li>
      ))}
    </ul>
  );
}
