import { markWords } from "../../shared/mark-words";
import { Lemma } from "../Lemma";
import { kindName } from "../word-kinds";
import type { StudyCard } from "./study-card";

type Face = Pick<StudyCard, "lemma" | "translation" | "meaning" | "sentence" | "direction" | "forms" | "kind" | "article" | "target">;

// The card itself is the accessible control; this is a larger tap target beside it.
function Next({ onTap }: { onTap?: () => void }) {
  return (
    <button type="button" className="card-next" onClick={onTap} tabIndex={-1} aria-hidden="true">
      <svg viewBox="0 0 34 14" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M0 7h32M25 1l7 6-7 6" />
      </svg>
    </button>
  );
}

function Arrow() {
  return (
    <svg className="card-arrow" viewBox="0 0 18 50" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 0v48M1 34l8 14 8-14" />
    </svg>
  );
}

const marked = (card: Face) =>
  markWords(card.sentence, card.lemma, card.forms).map((part, i) =>
    part.marked ? <u key={`${i}-${part.text}`}>{part.text}</u> : part.text,
  );

type Props = { card: Face; revealed: boolean; onTap?: () => void; next?: boolean };

export function FlashCard({ card, revealed, onTap, next = false }: Props) {
  const kind = kindName(card.target, card.kind);
  const kindLine = kind && (
    <span className="word-kind" lang={card.target}>
      {kind}
    </span>
  );
  const context = card.sentence && (
    <span className="card-context" lang={card.target}>
      {marked(card)}
    </span>
  );
  return (
    <>
      <button type="button" className="card" onClick={onTap} disabled={!onTap} aria-live="polite">
        {card.direction === "read" ? (
          <>
            <span className="card-word" lang={card.target}>
              <Lemma lemma={card.lemma} article={card.article} />
            </span>
            {context}
          </>
        ) : (
          <span className="card-word">{card.translation}</span>
        )}
        {!revealed && <span className="card-slot" aria-hidden="true" />}
        {revealed && <Arrow />}
        {revealed && card.direction === "read" && (
          <>
            <span className="card-translation">{card.translation}</span>
            {kindLine}
            {card.meaning && (
              <span className="card-meaning" lang={card.target}>
                {card.meaning}
              </span>
            )}
          </>
        )}
        {revealed && card.direction === "recall" && (
          <>
            <span className="card-answer" lang={card.target}>
              <Lemma lemma={card.lemma} article={card.article} />
            </span>
            {kindLine}
            {context}
          </>
        )}
      </button>
      {revealed && next && <Next onTap={onTap} />}
    </>
  );
}
