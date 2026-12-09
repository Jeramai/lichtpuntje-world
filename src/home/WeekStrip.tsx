import { useState } from "react";
import { weekOf } from "../../shared/streak";
import { Spark } from "../Spark";
import { DUTCH } from "./dutch";

type Props = { days: ReadonlySet<string>; streak: number; label: string };

// Home remounts on a new day, so the date taken at mount stays right.
export function WeekStrip({ days, streak, label }: Props) {
  const [now] = useState(() => new Date());
  return (
    <div className="week">
      <ol lang="nl">
        {weekOf(days, now).map((day) => (
          <li key={day.key} className={`week-day ${day.state}${day.today ? " today" : ""}`}>
            <Spark size={18} />
            <span>{day.date.toLocaleDateString(DUTCH, { weekday: "short" }).slice(0, 2)}</span>
          </li>
        ))}
      </ol>
      {streak > 0 && <span className="week-count">{label}</span>}
    </div>
  );
}
