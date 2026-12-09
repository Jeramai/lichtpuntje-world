# Lichtpuntje

A calm way to learn Spanish or Dutch by reading. Lichtpuntje turns real news into short Spanish or Dutch articles at
your level, on topics you pick. Tap a word to see what it means, save it, and practise it later with spaced
repetition. A morning or evening reminder brings you back each day.

**Live app:** https://lichtpuntje.amplify.app · **Video (1 min):** https://youtu.be/i04wbPCJBP4

Built for the AWS Amplify "Amplify Your Ideas" hackathon (#social-good): people who move to a new country learn its
language faster when reading is a small daily habit, not a textbook.

## What it does

- **Read without an account.** Every article is a public page with its word help, and the landing page lists the
  newest ones. Search engines get real HTML, a sitemap and structured data.
- **Articles at your level.** Signed-in readers pick a level (A1 to C1), a writing style and topics. Gemini writes an
  article from a real news story or Wikipedia page, with a translation of every sentence and help for every word.
- **Ten own languages.** Screens, word help and translations come in English, Dutch, German, French, Spanish,
  Italian, Portuguese, Polish, Turkish or Ukrainian. Each language is one typed file in `src/locales/`, so a missing
  string fails the type check.
- **A shared library.** Every article goes into one library that all readers share. A request first gets an article
  another reader made at the same level and topic, so Gemini writes only when the shelf is empty.
- **History and streak on every device.** Reads, likes, votes and learned days live in Postgres. Saved words and
  practice cards stay on the device.
- **Practice and reminders.** Saved words come back as flashcards (FSRS). Web push reminds a reader who has not
  learned yet today, on their own local day.

## Stack

- React 19 + Vite PWA (offline reading, web push)
- Hono API on Node, served by the AWS Amplify Gen 3 Node adapter under `/api`, plus `/article/*`, `/sitemap.xml` and
  `/robots.txt` for the public pages
- Amplify Gen 3 backend: managed Postgres with row level security on every table, email sign-in with verification
- Gemini (free API) writes and glosses the articles
- A Cloudflare cron Worker (`cron/`) calls `/api/cron/reminders` every 15 minutes, because Amplify Gen 3 has no
  scheduler

It runs at no cost: the Amplify Basic plan, the free Gemini API and the free Cloudflare Workers plan.

## Built with the AWS Agent Toolkit

The app was moved from Cloudflare Workers to Amplify Gen 3 with Claude Code and the Agent Toolkit `aws-amplify` skill.
The skill drove the whole Amplify side:

- scaffolding the Gen 3 app, the Node adapter build and `amplify.jsonc`
- writing the migrations in `migrations/`, each with its grants, row level security and policies, and checking them
  with `local db lint`
- the local stack (`aws amplifygen3 local run`) with Postgres, sign-in and a mail catcher
- environments, secrets (`var set --secret`) and deploys to preview and production
- finding platform behaviour from evidence, for example that the Node adapter ignores `spa_fallback` (so each client
  route has a rewrite) and that the managed firewall blocks requests with no User-Agent

`docs/decisions.md` records each decision and why.

## Run it locally

Needs Node 22.12+, Bun, Docker and AWS CLI v2 with Amplify Gen 3.

```bash
bun install
bun run vapid
```

`bun run vapid` writes VAPID keys to `.dev.vars` (ignored by git). Add `GEMINI_API_KEY=<your key>` to that file, then
start the stack with the file loaded:

```bash
set -a; . ./.dev.vars; set +a; export VAPID_SUBJECT=mailto:you@example.com; aws amplifygen3 local run
```

`local run` starts Postgres, sign-in, a mail catcher for the verification emails and the Vite dev server, which also
serves the API.

## Deploy

```bash
aws amplifygen3 deploy
```

This deploys to the `preview` environment; add `-e production` for production. Each environment needs
`GEMINI_API_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` and `CRON_SECRET`
(`aws amplifygen3 var set <NAME> --env <env>`, with `--secret` for the keys). The cron Worker needs the same
`CRON_SECRET` (`wrangler secret put CRON_SECRET`) and deploys with `bun run cron:deploy`.

## Checks

```bash
bun run test && bun run typecheck && bun run lint && bun run deadcode
```

## Licence

MIT
