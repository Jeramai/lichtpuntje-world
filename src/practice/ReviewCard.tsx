import type { Style } from "../../shared/article";
import { type useStrings, voiceOf } from "../i18n";
import { FlashCard } from "./FlashCard";
import { GradeButtons } from "./GradeButtons";
import type { useReview } from "./useReview";

type Props = { t: ReturnType<typeof useStrings>; style: Style; review: ReturnType<typeof useReview> };

export function ReviewCard({ t, style, review }: Props) {
  const { current, revealed, encouraging, flip, grade } = review;
  if (!current) return null;
  return (
    <>
      <FlashCard card={current} revealed={revealed} onTap={revealed ? () => undefined : flip} />
      <div className="actions">
        {encouraging && <p className="encouragement">{voiceOf(t, style).encouragement}</p>}
        {revealed && !encouraging && <GradeButtons t={t} onGrade={grade} />}
      </div>
    </>
  );
}
