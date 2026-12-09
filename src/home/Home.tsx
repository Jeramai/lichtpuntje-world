import { useEffect, useLayoutEffect, useState } from "react";
import { TARGET_LOCALES } from "../../shared/languages";
import { allArticles, startOfToday, type StoredArticle } from "../db";
import { syncHistory } from "../library/library-api";
import { useStrings, voiceOf } from "../i18n";
import { useDueCards } from "../practice/useDueCards";
import { markHome, type Navigate } from "../router";
import { Gear } from "../Gear";
import { Screen } from "../Screen";
import { appLanguage, type Profile } from "../session";
import { TopicOptions } from "../topics/TopicOptions";
import { useStreak } from "../useStreak";
import { greetingOf } from "./greeting";
import { EarlierList } from "./EarlierList";
import { DayFrames } from "./DayFrames";
import { WeekStrip } from "./WeekStrip";

export function Home({ profile, navigate }: { profile: Profile; navigate: Navigate }) {
  const t = useStrings(appLanguage(profile));
  const [articles, setArticles] = useState<StoredArticle[]>();
  const streak = useStreak();
  const due = useDueCards(profile.target);
  const [now, setNow] = useState(() => new Date());

  const ready = Boolean(articles && streak && due);

  useEffect(() => {
    markHome();
    void allArticles().then(setArticles);
  }, []);

  useEffect(() => {
    void syncHistory(profile.native)
      .then(allArticles)
      .then(setArticles)
      .catch(() => undefined);
  }, [profile.native]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") setNow(new Date());
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);

  useLayoutEffect(() => {
    if (ready) window.scrollTo(0, window.history.state?.scroll ?? 0);
  }, [ready]);

  if (!articles || !streak || !due) return null;

  const since = startOfToday();
  const today = articles.filter((a) => a.createdAt >= since);
  const returning = streak.streak === 0 && streak.total > 0;
  const leave: Navigate = (to, options) => {
    window.history.replaceState({ ...window.history.state, scroll: window.scrollY }, "");
    navigate(to, options);
  };
  const open = (article: StoredArticle) => leave(`/article/${article.id}`);

  return (
    <Screen
      title={returning ? voiceOf(t, profile.style).welcomeBack : greetingOf(profile.target, now.getHours())}
      progress={
        <span className="bar-end">
          {now.toLocaleDateString(TARGET_LOCALES[profile.target], { weekday: "long", day: "numeric", month: "short" })}
          <button type="button" className="settings" onClick={() => leave("/settings")} aria-label={t.settingsTitle.join(" ")}>
            <Gear />
          </button>
        </span>
      }
    >
      <WeekStrip target={profile.target} days={streak.days} streak={streak.streak} label={t.streakDays(streak.streak)} />
      {today.length ? (
        <DayFrames articles={today} t={t} onOpen={open} onOneMore={() => leave("/topics")} />
      ) : (
        <TopicOptions profile={profile} t={t} navigate={leave} />
      )}
      <ul className="options library-link">
        <li>
          <button type="button" className="option" onClick={() => leave("/library")}>
            <span className="option-label">{t.library}</span>
            <span className="mark" aria-hidden="true">
              &rarr;
            </span>
          </button>
        </li>
      </ul>
      <EarlierList articles={articles.filter((a) => a.createdAt < since)} t={t} onOpen={open} />
      {due.length > 0 && (
        <div className="actions">
          <button type="button" className="pill fill" onClick={() => leave("/practice")}>
            {t.practiceWords(due.length)}
          </button>
        </div>
      )}
    </Screen>
  );
}
