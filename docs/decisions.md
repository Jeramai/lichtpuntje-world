# Decisions

## 2026-12-09: Week 1, move to AWS Amplify Gen 3

- New repository with a fresh history. The household version stays private; this one is MIT.
- Email and password sign-in replaces invite links.
- The Hono API runs on Node through `@aws-amplifygen3/adapter-nodejs` under `/api`. Bun bundles it to
  `build/server.mjs`, because the adapter traces JavaScript entrypoints only.
- In development `@hono/vite-dev-server` serves the API inside Vite, so `aws amplifygen3 local run` starts everything.
- The API checks a user's JWT by reading the `me` view as that user: the backend validates the token, not our code.
- Daily limits live in `public.usage`. Users can read their own row; only the server (`service_role`, through
  `count_use`) writes it, so a user cannot reset a limit through the Data API.
- Reminders live in `public.reminders`, one row per user, written as the user under row level security.
- `HTMLRewriter` is Cloudflare-only; `node-html-parser` reads source pages, capped at 2 MB.
- On an iPhone in Safari the app shows the home-screen steps first, because the installed app keeps its own storage
  and only the installed app gets push.

## 2026-12-09: Reminders through a Cloudflare cron

- Amplify Gen 3 has no scheduler. A tiny Worker in `cron/` (Cloudflare free plan) posts to `/api/cron/reminders`
  every 15 minutes with a shared `CRON_SECRET`; the Amplify server does the work. EventBridge Scheduler was
  rejected to keep the AWS account at Amplify only, so it cannot create charges.
- The server reads all reminders as `service_role`, skips readers who read an article today, and claims each send in
  `public.reminder_sends` (on conflict do nothing) before it pushes, so a repeated cron run sends nothing twice.
- One phone can hold rows for two accounts after a switch; only the newest row for a push endpoint is reminded.
- A 404 or 410 from the push service deletes that reminder.
- Access logs stay off: delivery to CloudWatch can cost money.

## 2026-12-09: Daily limits on the reader's own day

- The app sends its time zone in `x-time-zone`; the server counts articles and glosses on that local day, so the
  limit resets at the reader's midnight, not Amsterdam's. A missing or invalid zone falls back to Europe/Amsterdam.
- The reminder sender skips a reader who read an article on their own local day.
- Accepted trade-off: a signed-in user who forges the header can count on a neighbouring day and get up to three
  days of articles at once. Gemini's own rate limits cap the damage; pin the zone per user if it is abused.

## 2026-12-09: Email verification

- `requireEmailVerification` is on: a sign-up gets no session until the reader opens the emailed link.
- The backend verifies the link but signs no one in (`autoSignInAfterVerification` changed nothing locally). The link
  lands on `/sign-in?verified`, which opens the sign-in form; the "check your email" screen signs in with the password the
  reader typed, because on a phone the link often opens in the browser, not the installed app.
- `bun fmt` writes trailing commas, which `aws amplifygen3 local run` refuses, so `amplify.jsonc` is in `.prettierignore`.
- The built-in emails come in English, Spanish and Chinese only; Dutch needs our own SMTP server.

## 2026-12-09: Landing page, privacy page and account controls

- A signed-out visitor in a browser sees the landing page first; the installed app skips it. The page reuses `Screen`,
  so its sticky button is the one call to action.
- `/privacy` lists what the server keeps, what stays on the device and which services get data, in English and Dutch.
- Settings has Privacy, Sign out and Delete account. Sign out keeps the device data. Delete account calls
  `DELETE /api/account`, which deletes the auth user as `service_role`; every table cascades, and the app then clears
  IndexedDB and localStorage.
- The Node adapter build ignores `spa_fallback`, so `amplify.jsonc` rewrites each client route to `/index.html`. A new
  route needs a line there, or a direct visit gets a 404.
- The landing page is `/` and the sign-in form is `/sign-in`, so the back button moves between them. A signed-out
  reader on an app page, or a signed-in reader on `/sign-in`, is sent to `/` with a replace.

## 2026-12-09: Shared library, reading history and learned days in Postgres

- Every article Lichtpuntje writes goes into `public.articles`, readable by every signed-in reader. The many versions
  (level, length, style) are content the website can promote later.
- A request for a topic first takes the newest article at the reader's target, level, length and topic that they have
  not read (`next_shared_article`), so Gemini writes only when the shelf is empty. A reused article does not count
  towards the daily article limit. A follow-up is always written fresh.
- The server reads a follow-up's subject from the stored article; the client sends only `followUpOf`, so no client text
  reaches Gemini.
- Word help is per native language in `public.article_glosses`, made once per language and kept.
- `public.reads` is the history, with likes and votes; `public.learned_days` is the streak and what the reminder cron
  checks. Reading and practice both add a day.
- IndexedDB stays as the device cache: Home pulls the history into it, so likes, the level nudge and follow-ups keep
  working offline. Saved words and practice cards stay on the device only.
- The backup file is gone: the history is on the server, and words and cards were judged not worth a backup.
- Sign out clears the articles and days on the device, because the next account must not see them; words and cards
  stay.
- Deleting an account sets `articles.author_id` to null, so the shared articles stay without a link to the reader.

## 2026-12-09: Reading without an account

- Anyone can read a listed article and its stored word help; only a signed-in reader can create an article or word help,
  so every Gemini call still needs an account and its daily limits.
- `/article/:id`, `/sitemap.xml` and `/robots.txt` go to the server (`--route` in the build). The article page is the
  built `index.html` with the title, description, canonical link, Open Graph tags, JSON-LD and the article text in
  `#root`, which the app replaces on its first render. Only production is indexable; every other environment answers
  `noindex` and a `Disallow: /` robots file.
- Visitors see only Wikimedia images; images from news sites stay behind sign-in.
- `articles.listed` takes an article out of the public pages, the library and the reuse pool with one update.
- The landing page lists the newest articles as links, so visitors and crawlers reach the article pages.

## 2026-12-09: Spanish as a second reading language

- `TARGET_LANGUAGES` is `nl` and `es`. The reader picks one as the first onboarding step and can change it in
  Settings.
- Grammar that differs per language lives in `server/content/grammar.ts` (noun articles, word types, dictionary
  forms, reader address, conjunction examples for the level guide) and `src/word-kinds.ts` (word type names).
  Spanish has no separable verbs; a reflexive verb gets its infinitive with -se.
- Dutch news feeds carry `only: "nl"`; Spanish articles come from the international feeds and Wikipedia.
- Saved words and cards are keyed by language and lemma (IndexedDB version 3), because short words such as "de" and
  "en" exist in both languages. The upgrade marks every older word and card as Dutch.
- Home, practice, the warm-up and the words woven into a new article follow the current reading language; the history
  keeps every article, each marked with its own language.
- A push reminder uses the language of the reader's newest read article, so the cron needs no extra column.

## 2026-12-09: One own language for screens and word help

- The reader's own language (`native`) now also sets the screens; the separate app language and the beginner rule
  that forced English screens are gone. A stored profile with an old `ui` field ignores it.
- Every native language has its own file in `src/locales/` with the app strings, the landing page and the privacy
  page, typed by `Locale`. Visitors get the language of their device, else English.
- Dutch learners no longer see Dutch screens: the own language can never be the language they read.

## 2026-12-23: Fixes from the household version

- The best Gemini models write the article, but the fast models start after 8 seconds and the first good answer wins.
  The best models are often overloaded, and trying them one by one took 35 to 45 seconds.
- A source page without text is passed over, at most three picks; the headline alone is the last resort. nu.nl and
  thekitchn.com are out: they give a server no article text. Wikipedia pages are read whole and cut at 6000 characters.
- A failed call for the last missing words keeps the translations that are already there. That reader sees them, but
  the server does not store them, and the device asks again the next time the article opens.
- The service worker answers every page load with the cached `index.html`, so each screen opens offline. Crawlers have
  no service worker and still get the server-rendered article page. A session read that fails offline no longer counts
  as signed out.
- Flash cards have a frame, a dashed slot for the hidden answer and, in the warm-up, an arrow to the next card.
