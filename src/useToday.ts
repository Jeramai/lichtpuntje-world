import { useEffect, useState } from "react";
import { startOfToday } from "./db";

export function useToday() {
  const [today, setToday] = useState(startOfToday);
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") setToday(startOfToday());
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);
  return today;
}
