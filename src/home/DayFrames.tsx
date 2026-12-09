import { DAILY_ARTICLES } from "../../shared/article";
import type { StoredArticle } from "../db";
import type { useStrings } from "../i18n";
import { Spark } from "../Spark";
import { firstSentence } from "./first-sentence";

type Props = {
  articles: StoredArticle[];
  t: ReturnType<typeof useStrings>;
  onOpen: (article: StoredArticle) => void;
  onOneMore: () => void;
};

function Photo({ article }: { article: StoredArticle }) {
  return <span className="print">{article.image ? <img src={article.image.url} alt="" /> : <Spark size={28} />}</span>;
}

export function DayFrames({ articles, t, onOpen, onOneMore }: Props) {
  const inDayOrder = articles.toReversed();
  const main = articles[0];
  if (!main) return null;
  const number = (article: StoredArticle) => `Nº ${inDayOrder.indexOf(article) + 1}`;
  const others = inDayOrder.filter((article) => article !== main);
  const open = DAILY_ARTICLES - articles.length;

  return (
    <>
      <button type="button" className="frame" onClick={() => onOpen(main)}>
        <Photo article={main} />
        <span className="frame-number">{number(main)}</span>
        <span className="frame-title" lang={main.profile.target}>
          {main.title}
        </span>
        <span className="frame-teaser" lang={main.profile.target}>
          {firstSentence(main)}
        </span>
      </button>
      <ul className="frames">
        {others.map((article) => (
          <li key={article.id}>
            <button type="button" className="frame small" onClick={() => onOpen(article)}>
              <Photo article={article} />
              <span className="frame-number">{number(article)}</span>
              <span className="frame-title" lang={article.profile.target}>
                {article.title}
              </span>
            </button>
          </li>
        ))}
        {Array.from({ length: open }, (_, i) => (
          <li key={`open-${i}`}>
            <button type="button" className="frame small empty" onClick={onOneMore} aria-label={t.oneMore}>
              <span className="print">{i === 0 ? t.oneMore : null}</span>
              <span className="frame-number">{`Nº ${articles.length + i + 1}`}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
