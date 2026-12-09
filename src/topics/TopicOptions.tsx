import { useEffect, useState } from "react";
import { type Topic, TOPICS } from "../../shared/article";
import { nextFollowUp, surprisePool } from "../../shared/likes";
import { allArticles, type StoredArticle } from "../db";
import type { useStrings } from "../i18n";
import type { Navigate } from "../router";
import type { Profile } from "../session";

type Props = { profile: Profile; t: ReturnType<typeof useStrings>; navigate: Navigate };

export function TopicOptions({ profile, t, navigate }: Props) {
  const [articles, setArticles] = useState<StoredArticle[]>();
  useEffect(() => {
    void allArticles().then(setArticles);
  }, []);

  const ordered = [...profile.topics, ...TOPICS.filter((topic) => !profile.topics.includes(topic))];
  const read = (topic: Topic) => navigate(`/read?topic=${topic}`);
  const surprise = async () => {
    const list = articles ?? (await allArticles());
    const next = nextFollowUp(list);
    if (next) return navigate(`/read?topic=${next.topic}&follow=${next.id}`);
    const pool = surprisePool(profile.topics, list);
    read(pool[Math.floor(Math.random() * pool.length)] ?? "fun-facts");
  };

  return (
    <ul className="options">
      {ordered.map((topic) => (
        <li key={topic}>
          <button type="button" className="option" onClick={() => read(topic)}>
            <span className="option-label">{t.topics[topic]}</span>
          </button>
        </li>
      ))}
      <li>
        <button type="button" className="option" onClick={() => void surprise()}>
          <span className="option-label surprise">{t.surprise}</span>
        </button>
      </li>
    </ul>
  );
}
