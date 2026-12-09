export const DUTCH = "nl-NL";

export function greetingOf(hour: number): readonly [string, string] {
  if (hour >= 6 && hour < 12) return ["Goede-", "morgen"];
  if (hour >= 12 && hour < 18) return ["Goede-", "middag"];
  return ["Goeden-", "avond"];
}
