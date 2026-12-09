import { useCallback, useRef, useState } from "react";
import { type Grade, Rating } from "ts-fsrs";
import { rateCard } from "./cards";
import type { StudyCard } from "./study-card";

const ENCOURAGE_MS = 1400;
const MAX_REPEATS = 2;

export function useReview(cards: StudyCard[]) {
  const [queue, setQueue] = useState(cards);
  const [revealed, setRevealed] = useState(false);
  const [encouraging, setEncouraging] = useState(false);
  const repeats = useRef(new Map<string, number>());
  const busy = useRef(false);
  const current = queue[0];
  const [finished, setFinished] = useState(0);
  const [repeated, setRepeated] = useState(0);

  const flip = useCallback(() => setRevealed(true), []);

  const grade = useCallback(
    async (rating: Grade) => {
      if (!current || busy.current) return;
      busy.current = true;
      const rated = await rateCard(current, rating).catch(() => current);
      const count = repeats.current.get(current.id) ?? 0;
      const again = rating === Rating.Again && count < MAX_REPEATS;
      if (again) repeats.current.set(current.id, count + 1);
      const advance = () => {
        busy.current = false;
        setRevealed(false);
        setEncouraging(false);
        setQueue((q) => (again ? [...q.slice(1), rated] : q.slice(1)));
        if (again) setRepeated((n) => n + 1);
        else setFinished((n) => n + 1);
      };
      if (rating !== Rating.Again) return advance();
      setEncouraging(true);
      window.setTimeout(advance, ENCOURAGE_MS);
    },
    [current],
  );

  return { current, revealed, encouraging, flip, grade, position: finished + 1, total: cards.length + repeated };
}
