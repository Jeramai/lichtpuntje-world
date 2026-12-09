import { useEffect, useState } from "react";
import { useStrings, voiceOf } from "../i18n";
import { cameFromApp, goHome, type Navigate } from "../router";
import { Screen } from "../Screen";
import { appLanguage, type Profile } from "../session";
import { useStreak } from "../useStreak";
import { dueCards, trickyCards } from "./cards";
import { ReviewCard } from "./ReviewCard";
import type { StudyCard } from "./study-card";
import { useReview } from "./useReview";

const SESSION_CARDS = 20;
const TRICKY_CARDS = 10;

type Props = { profile: Profile; tricky: boolean; navigate: Navigate };

export function PracticeScreen({ profile, tricky, navigate }: Props) {
  const [cards, setCards] = useState<StudyCard[]>();
  useEffect(() => {
    void (tricky ? trickyCards(profile.target, TRICKY_CARDS) : dueCards(profile.target, SESSION_CARDS)).then(setCards);
  }, [tricky, profile.target]);
  if (!cards) return null;
  return <Session profile={profile} cards={cards} tricky={tricky} navigate={navigate} />;
}

function Session({ profile, cards, tricky, navigate }: Props & { cards: StudyCard[] }) {
  const t = useStrings(appLanguage(profile));
  const review = useReview(cards);
  const close = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));
  if (!review.current) return <Done profile={profile} offerTricky={!tricky} navigate={navigate} />;

  return (
    <main className="screen practice">
      <div className="bar">
        <button type="button" className="bare" onClick={close} aria-label={t.close}>
          &times;
        </button>
        <span>
          {review.position} / {review.total}
        </span>
      </div>
      <ReviewCard t={t} style={profile.style} review={review} />
    </main>
  );
}

function Done({ profile, offerTricky, navigate }: { profile: Profile; offerTricky: boolean; navigate: Navigate }) {
  const t = useStrings(appLanguage(profile));
  const streak = useStreak();
  const [tricky, setTricky] = useState(0);
  useEffect(() => {
    if (offerTricky) void trickyCards(profile.target, TRICKY_CARDS).then((list) => setTricky(list.length));
  }, [offerTricky, profile.target]);

  return (
    <Screen title={voiceOf(t, profile.style).doneTitle} action={{ label: t.home, onClick: () => goHome(navigate) }}>
      {streak && streak.streak > 0 && (
        <div className="streak">
          <span className="streak-number">{streak.streak}</span>
          <span className="streak-label">{t.daysInARow}</span>
          <span className="streak-total">{t.daysLearned(streak.total)}</span>
        </div>
      )}
      {tricky > 0 && (
        <button type="button" className="pill" onClick={() => navigate("/practice?set=tricky", { replace: true })}>
          {t.trickyWords}
        </button>
      )}
    </Screen>
  );
}
