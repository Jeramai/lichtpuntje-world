import { useEffect, useState } from "react";
import type { Level } from "../../shared/article";
import { type Feel, nudgedLevel } from "../../shared/level";
import { followUpRead } from "../../shared/likes";
import { allArticles, articlesSince, startOfToday } from "../db";
import { useStrings } from "../i18n";
import { goHome, type Navigate } from "../router";
import { Screen } from "../Screen";
import { appLanguage, type Profile } from "../session";
import { addCard } from "../practice/cards";
import { useDueCards } from "../practice/useDueCards";
import { useSavedWords } from "../words";
import { ArticleEnd } from "./ArticleEnd";
import { ArticleView } from "./ArticleView";
import { WarmUp } from "./WarmUp";
import { type ArticleSource, useArticle } from "./useArticle";

type Props = { profile: Profile; onProfile: (profile: Profile) => void; source: ArticleSource; navigate: Navigate };

export function ArticleScreen({ profile, onProfile, source, navigate }: Props) {
  const t = useStrings(appLanguage(profile));
  const { article, status, retry, mark } = useArticle(profile, source);
  const target = article?.profile.target ?? profile.target;
  const { words, save, remove } = useSavedWords(target);
  const [lookups, setLookups] = useState(0);
  const due = useDueCards(target, lookups);
  const [readToday, setReadToday] = useState(0);
  const [ideaRead, setIdeaRead] = useState(false);
  const [newLevel, setNewLevel] = useState<Level>();
  const [opened, setOpened] = useState("id" in source);
  const topic = article?.topic ?? ("topic" in source ? source.topic : undefined);
  const home = () => goHome(navigate);

  const vote = async (feel: Feel) => {
    if (!article) return;
    await mark({ feel: article.feel === feel ? undefined : feel });
    const level = nudgedLevel(
      profile.level,
      (await allArticles()).filter((a) => a.profile.target === profile.target),
    );
    if (!level) return;
    onProfile({ ...profile, level });
    setNewLevel(level);
  };

  useEffect(() => {
    void articlesSince(startOfToday()).then((list) => setReadToday(list.length));
    if (article?.id) void allArticles().then((list) => setIdeaRead(followUpRead(list, article.id)));
  }, [article?.id]);

  if (status === "limit") {
    return (
      <Screen title={t.limitTitle} action={{ label: t.home, onClick: home }}>
        {null}
      </Screen>
    );
  }
  if (status === "failed") {
    return (
      <Screen title={t.failedTitle} action={{ label: t.retry, onClick: retry }}>
        {null}
      </Screen>
    );
  }
  if (!article || !opened) {
    const open = () => {
      window.scrollTo(0, 0);
      setOpened(true);
      setLookups((n) => n + 1);
    };
    return (
      <Screen title={t.warmUpTitle} progress={topic && t.topics[topic]}>
        {article ? (
          <button type="button" className="pill fill ready" onClick={open}>
            {t.readArticle}
          </button>
        ) : (
          <progress className="writing" aria-label={t.writingTitle.join(" ")} />
        )}
        {due && <WarmUp t={t} target={target} style={profile.style} due={due} words={[...words.values()]} />}
      </Screen>
    );
  }

  return (
    <main className="screen reading">
      <div className="bar">
        <button type="button" className="bare" onClick={home} aria-label={t.back}>
          &larr;
        </button>
        <span>{t.topics[article.topic]}</span>
      </div>
      <ArticleView
        article={article}
        t={t}
        words={words}
        onSave={save}
        onRemove={remove}
        onLookup={(word) => void addCard(word).then(() => setLookups((n) => n + 1))}
      />
      <ArticleEnd
        article={article}
        t={t}
        readToday={readToday}
        ideaRead={ideaRead}
        newLevel={newLevel}
        onLike={() => void mark({ liked: !article.liked }).catch(console.error)}
        onVote={(feel) => void vote(feel).catch(console.error)}
        onNext={navigate}
      />
    </main>
  );
}
