# Decisions

## 2026-12-09: Week 1, move to AWS Amplify Gen 3

- New repository with a fresh history. The household version stays private; this one is MIT.
- Email and password sign-in replaces invite links. Email verification is off for now; turn on
  `requireEmailVerification` before the public beta.
- The Hono API runs on Node through `@aws-amplifygen3/adapter-nodejs` under `/api`. Bun bundles it to
  `build/server.mjs`, because the adapter traces JavaScript entrypoints only.
- In development `@hono/vite-dev-server` serves the API inside Vite, so `aws amplifygen3 local run` starts everything.
- The API checks a user's JWT by reading the `me` view as that user: the backend validates the token, not our code.
- Daily limits live in `public.usage`. Users can read their own row; only the server (`service_role`, through
  `count_use`) writes it, so a user cannot reset a limit through the Data API.
- Reminders live in `public.reminders`, one row per user, written as the user under row level security.
  The 15-minute cron sender is not moved yet: it becomes an EventBridge Scheduler job in week 3.
- `HTMLRewriter` is Cloudflare-only; `node-html-parser` reads source pages, capped at 2 MB.
- On an iPhone in Safari the app shows the home-screen steps first, because the installed app keeps its own storage
  and only the installed app gets push.
