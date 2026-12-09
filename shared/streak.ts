const pad = (n: number) => String(n).padStart(2, "0");

export const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const previousDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);

function weekKey(date: Date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7));
  return dayKey(monday);
}

// One missed day per Monday-to-Sunday week is forgiven; today does not break the streak until it ends.
export function streakOf(learned: ReadonlySet<string>, today: Date) {
  const first = [...learned].sort()[0];
  if (!first) return 0;
  const frozenWeeks = new Set<string>();
  let day = learned.has(dayKey(today)) ? today : previousDay(today);
  let streak = 0;
  while (dayKey(day) >= first) {
    if (learned.has(dayKey(day))) streak++;
    else if (frozenWeeks.has(weekKey(day))) break;
    else frozenWeeks.add(weekKey(day));
    day = previousDay(day);
  }
  return streak;
}

export type WeekDay = { key: string; date: Date; state: "learned" | "frozen" | "open"; today: boolean };

// streakOf spends the freeze on the latest missed day; it only shows when it bridged to a learned day.
export function weekOf(learned: ReadonlySet<string>, today: Date): WeekDay[] {
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
  const first = [...learned].sort()[0] ?? "9999";
  const todayKey = dayKey(today);
  const week = Array.from({ length: 7 }, (_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
  const missed = week.findLast((date) => dayKey(date) < todayKey && dayKey(date) > first && !learned.has(dayKey(date)));
  const frozen = missed && learned.has(dayKey(previousDay(missed))) ? dayKey(missed) : undefined;
  return week.map((date) => {
    const key = dayKey(date);
    let state: WeekDay["state"] = "open";
    if (learned.has(key)) state = "learned";
    else if (key === frozen) state = "frozen";
    return { key, date, state, today: key === todayKey };
  });
}
