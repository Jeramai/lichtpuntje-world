import { useEffect, useState } from "react";
import { streakOf } from "../shared/streak";
import { allDays } from "./db";

export function useStreak() {
  const [state, setState] = useState<{ streak: number; total: number; days: Set<string> }>();
  useEffect(() => {
    void allDays().then((list) => {
      const days = new Set(list);
      setState({ streak: streakOf(days, new Date()), total: days.size, days });
    });
  }, []);
  return state;
}
