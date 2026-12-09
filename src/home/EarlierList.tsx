import type { StoredArticle } from "../db";
import type { useStrings } from "../i18n";
import { firstSentence } from "./first-sentence";

type Props = { articles: StoredArticle[]; t: ReturnType<typeof useStrings>; onOpen: (article: StoredArticle) => void };

function byMonth(articles: StoredArticle[], locale: string) {
  const thisYear = new Date().getFullYear();
  const months = new Map<string, StoredArticle[]>();
  for (const article of articles) {
    const date = new Date(article.createdAt);
    const options: Intl.DateTimeFormatOptions = date.getFullYear() === thisYear ? { month: "long" } : { month: "long", year: "numeric" };
    const month = date.toLocaleDateString(locale, options);
    months.set(month, [...(months.get(month) ?? []), article]);
  }
  return [...months];
}

export function EarlierList({ articles, t, onOpen }: Props) {
  if (!articles.length) return null;

  return (
    <section className="earlier">
      {byMonth(articles, t.locale).map(([month, list]) => (
        <div key={month}>
          <h2>{month}</h2>
          <ul>
            {list.map((article) => {
              const date = new Date(article.createdAt);
              return (
                <li key={article.id}>
                  <button type="button" className="entry" onClick={() => onOpen(article)}>
                    <span className="entry-day">
                      <span className="entry-number">{date.getDate()}</span>
                      <span>{date.toLocaleDateString(t.locale, { weekday: "short" })}</span>
                    </span>
                    <span className="entry-text" lang={article.profile.target}>
                      <span className="entry-title">{article.title}</span>
                      <span className="entry-teaser">{firstSentence(article)}</span>
                    </span>
                    {article.image && <img src={article.image.url} alt="" loading="lazy" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
