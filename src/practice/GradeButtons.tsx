import { type Grade, Rating } from "ts-fsrs";
import type { GradeName, useStrings } from "../i18n";

const GRADES: [GradeName, Grade][] = [
  ["again", Rating.Again],
  ["hard", Rating.Hard],
  ["good", Rating.Good],
  ["easy", Rating.Easy],
];

type Props = { t: ReturnType<typeof useStrings>; onGrade: (grade: Grade) => void };

export function GradeButtons({ t, onGrade }: Props) {
  return (
    <div className="grades">
      {GRADES.map(([name, grade]) => (
        <button key={name} type="button" className={name === "good" ? "pill fill" : "pill"} onClick={() => onGrade(grade)}>
          {t.grades[name]}
        </button>
      ))}
    </div>
  );
}
