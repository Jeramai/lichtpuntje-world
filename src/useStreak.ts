import { useEffect, useState } from "react";
import { streakOf } from "../shared/streak";
import { allDays, putDay } from "./db";
import { fetchDays } from "./library/library-api";

// Days learned on another device come from the server and stay on this one too.
async function pullDays() {
  for (const day of await fetchDays()) await putDay(day);
}

export function useStreak() {
  const [state, setState] = useState<{ streak: number; total: number; days: Set<string> }>();
  useEffect(() => {
    const show = (list: string[]) => {
      const days = new Set(list);
      setState({ streak: streakOf(days, new Date()), total: days.size, days });
    };
    void allDays().then(show);
    void pullDays()
      .then(allDays)
      .then(show)
      .catch(() => undefined);
  }, []);
  return state;
}
