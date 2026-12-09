import { useState } from "react";
import { weekOf } from "../../shared/streak";
import { Spark } from "../Spark";
import { TARGET_LOCALES, type TargetLanguage } from "../../shared/languages";

type Props = { target: TargetLanguage; days: ReadonlySet<string>; streak: number; label: string };

// Home remounts on a new day, so the date taken at mount stays right.
export function WeekStrip({ target, days, streak, label }: Props) {
  const [now] = useState(() => new Date());
  return (
    <div className="week">
      <ol lang={target}>
        {weekOf(days, now).map((day) => (
          <li key={day.key} className={`week-day ${day.state}${day.today ? " today" : ""}`}>
            <Spark size={18} />
            <span>{day.date.toLocaleDateString(TARGET_LOCALES[target], { weekday: "short" }).slice(0, 2)}</span>
          </li>
        ))}
      </ol>
      {streak > 0 && <span className="week-count">{label}</span>}
    </div>
  );
}
