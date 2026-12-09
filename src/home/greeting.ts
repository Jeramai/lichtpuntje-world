import type { TargetLanguage } from "../../shared/languages";

type Part = "morning" | "afternoon" | "evening";

const GREETINGS: Record<TargetLanguage, Record<Part, readonly [string, string]>> = {
  nl: { morning: ["Goede-", "morgen"], afternoon: ["Goede-", "middag"], evening: ["Goeden-", "avond"] },
  es: { morning: ["Buenos", "días"], afternoon: ["Buenas", "tardes"], evening: ["Buenas", "noches"] },
};

function partOf(hour: number): Part {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  return "evening";
}

export const greetingOf = (target: TargetLanguage, hour: number) => GREETINGS[target][partOf(hour)];
