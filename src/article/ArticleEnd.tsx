import { DAILY_ARTICLES, type Level } from "../../shared/article";
import type { Feel } from "../../shared/level";
import type { StoredArticle } from "../db";
import { Heart } from "../Heart";
import type { useStrings } from "../i18n";

type Props = {
  article: StoredArticle;
  t: ReturnType<typeof useStrings>;
  readToday: number;
  ideaRead: boolean;
  newLevel: Level | undefined;
  onLike: () => void;
  onVote: (feel: Feel) => void;
  onNext: (to: string) => void;
};

function nextStep({ article, t, readToday, ideaRead }: Props) {
  if (readToday >= DAILY_ARTICLES) return undefined;
  if (article.liked && article.followUp && !ideaRead) {
    return { label: article.followUp.idea, lang: article.profile.target, to: `/read?topic=${article.topic}&follow=${article.id}` };
  }
  return { label: t.oneMore, lang: undefined, to: "/topics" };
}

export function ArticleEnd(props: Props) {
  const { article, t, newLevel, onLike, onVote, onNext } = props;
  const next = nextStep(props);
  const feelButton = (feel: Feel, label: string) => (
    <button type="button" className="quiet" aria-pressed={article.feel === feel} onClick={() => onVote(feel)}>
      {label}
    </button>
  );

  return (
    <div className="article-end">
      <div className="feel">
        {feelButton("easy", t.tooEasy)}
        <button
          type="button"
          className={article.liked ? "heart on" : "heart"}
          aria-pressed={Boolean(article.liked)}
          aria-label={t.like}
          onClick={onLike}
        >
          <Heart filled={article.liked} />
        </button>
        {feelButton("hard", t.tooHard)}
      </div>
      {newLevel && <output className="level-now">{t.levelNow(`${t.levels[newLevel]} (${newLevel})`)}</output>}
      {next && (
        <button key={next.to} type="button" className="option next" onClick={() => onNext(next.to)}>
          <span className="option-label" lang={next.lang}>
            {next.label}
          </span>
          <span className="mark" aria-hidden="true">
            &rarr;
          </span>
        </button>
      )}
    </div>
  );
}
