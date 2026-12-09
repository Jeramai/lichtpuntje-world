import { useCallback, useEffect, useState } from "react";
import { ArticleScreen } from "./article/ArticleScreen";
import { ChoiceScreen } from "./ChoiceScreen";
import { HomeScreenSteps } from "./onboarding/HomeScreenSteps";
import { Onboarding } from "./onboarding/Onboarding";
import { SIGN_IN_PATH, SignIn } from "./onboarding/SignIn";
import { SETTING_CHOICES } from "./onboarding/ProfileOptions";
import { PracticeScreen } from "./practice/PracticeScreen";
import { PushTest } from "./PushTest";
import { isIos, isStandalone } from "./platform";
import { Home } from "./home/Home";
import { closeNotifications } from "./push";
import { refreshReminder } from "./reminder";
import { ReminderScreen } from "./ReminderScreen";
import { SettingsScreen } from "./SettingsScreen";
import { goHome, HomeLink, type Navigate, useRoute } from "./router";
import { useToday } from "./useToday";
import { appLanguage, hasSession, loadProfile, onSignedIn, type Profile, saveProfile } from "./session";
import { deviceLanguage, LOCALES } from "./i18n";
import { Landing } from "./landing/Landing";
import { VisitorArticle } from "./visitor/VisitorArticle";
import { VisitorLibrary } from "./visitor/VisitorLibrary";
import { LibraryScreen } from "./library/LibraryScreen";
import { PrivacyScreen } from "./privacy/PrivacyScreen";
import { TopicScreen } from "./topics/TopicScreen";
import { TOPICS } from "../shared/article";
import { REMINDER_KINDS } from "../shared/reminder";
import { isOneOf } from "../shared/is-one-of";

const inSafariOnIphone = isIos() && !isStandalone();
const SIGNED_OUT_PATHS = new Set(["/", SIGN_IN_PATH, "/privacy"]);
const ARTICLE_PATH = /^\/article\/([\w-]+)$/;
const isOpenToVisitors = (pathname: string) => SIGNED_OUT_PATHS.has(pathname) || pathname === "/library" || ARTICLE_PATH.test(pathname);

export function App() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [profile, setProfile] = useState(loadProfile);
  const { path, navigate } = useRoute();
  const today = useToday();
  const { pathname } = new URL(path, window.location.origin);

  useEffect(() => {
    void hasSession().then(setSignedIn);
    return onSignedIn(setSignedIn);
  }, []);

  useEffect(() => {
    if (signedIn) void refreshReminder().catch(() => undefined);
  }, [signedIn]);

  // Keeps the address bar on a page the reader can see: app pages need a session, and sign-in needs none.
  useEffect(() => {
    if (signedIn === true && pathname === SIGN_IN_PATH) navigate("/", { replace: true });
    if (signedIn === false && !isStandalone() && !isOpenToVisitors(pathname)) navigate("/", { replace: true });
  }, [signedIn, pathname, navigate]);

  useEffect(() => {
    const close = () => {
      if (document.visibilityState === "visible") void closeNotifications().catch(() => undefined);
    };
    close();
    document.addEventListener("visibilitychange", close);
    return () => document.removeEventListener("visibilitychange", close);
  }, []);

  const onDone = useCallback((done: Profile) => {
    saveProfile(done);
    setProfile(done);
  }, []);

  const language = profile ? appLanguage(profile) : deviceLanguage();
  if (pathname === "/privacy") return <PrivacyScreen language={language} navigate={navigate} />;
  if (signedIn === null) return null;
  const visitorArticleId = pathname.match(ARTICLE_PATH)?.[1];
  if (!signedIn && pathname === "/library") {
    return (
      <VisitorLibrary
        language={language}
        startLabel={LOCALES[language].landing.start}
        onStart={() => navigate(SIGN_IN_PATH)}
        navigate={navigate}
      />
    );
  }
  if (!signedIn && visitorArticleId) {
    return <VisitorArticle id={visitorArticleId} language={language} startLabel={LOCALES[language].landing.start} navigate={navigate} />;
  }
  if (!signedIn && pathname !== SIGN_IN_PATH && !isStandalone()) {
    return <Landing language={language} onStart={() => navigate(SIGN_IN_PATH)} navigate={navigate} />;
  }
  if (inSafariOnIphone) return <HomeScreenSteps language={language} />;
  if (!signedIn) return <SignIn language={language} />;
  if (!profile) return <Onboarding onDone={onDone} />;

  return (
    <HomeLink value={() => goHome(navigate)}>
      <Routes path={path} profile={profile} onProfile={onDone} navigate={navigate} today={today} />
    </HomeLink>
  );
}

type RoutesProps = { path: string; profile: Profile; onProfile: (profile: Profile) => void; navigate: Navigate; today: string };

function Routes({ path, profile, onProfile, navigate, today }: RoutesProps) {
  const url = new URL(path, window.location.origin);
  const topic = url.searchParams.get("topic");
  const articleId = url.pathname.match(ARTICLE_PATH)?.[1];
  const choice = url.pathname.match(/^\/settings\/(\w+)$/)?.[1];
  const reminderKind = url.pathname.match(/^\/reminder\/(\w+)$/)?.[1];

  if (url.pathname === "/push") return <PushTest />;
  if (isOneOf(REMINDER_KINDS, reminderKind)) return <ReminderScreen kind={reminderKind} profile={profile} navigate={navigate} />;
  if (url.pathname === "/settings") return <SettingsScreen profile={profile} navigate={navigate} />;
  if (isOneOf(SETTING_CHOICES, choice)) {
    return <ChoiceScreen choice={choice} profile={profile} onProfile={onProfile} navigate={navigate} />;
  }
  if (url.pathname === "/practice") {
    return <PracticeScreen key={path} profile={profile} tricky={url.searchParams.get("set") === "tricky"} navigate={navigate} />;
  }
  if (url.pathname === "/topics") return <TopicScreen profile={profile} navigate={navigate} />;
  if (url.pathname === "/library") return <LibraryScreen profile={profile} navigate={navigate} />;
  if (url.pathname === "/read" && isOneOf(TOPICS, topic)) {
    const followUpOf = url.searchParams.get("follow") ?? undefined;
    return <ArticleScreen key={path} profile={profile} onProfile={onProfile} source={{ topic, followUpOf }} navigate={navigate} />;
  }
  if (articleId)
    return <ArticleScreen key={articleId} profile={profile} onProfile={onProfile} source={{ id: articleId }} navigate={navigate} />;
  return <Home key={today} profile={profile} navigate={navigate} />;
}
