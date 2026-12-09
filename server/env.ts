const NAMES = [
  "AMPLIFY_BACKEND_URL",
  "AMPLIFY_BACKEND_PUBLISHABLE_KEY",
  "CRON_SECRET",
  "GEMINI_API_KEY",
  "VAPID_SUBJECT",
  "VAPID_PUBLIC_KEY",
  "VAPID_PRIVATE_KEY",
] as const;

export type Env = Record<(typeof NAMES)[number], string>;

export function readEnv(): Env {
  const env = {} as Env;
  for (const name of NAMES) env[name] = process.env[name] ?? "";
  return env;
}
