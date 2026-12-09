# Lichtpuntje

A calm way to learn Dutch by reading. Lichtpuntje writes a short, real-news article at your level, on topics you pick.
Tap a word to see what it means, save it, and practise it later with spaced repetition. A morning or evening reminder
brings you back each day.

Built for the AWS Amplify "Amplify Your Ideas" hackathon (#social-good): people who move to the Netherlands learn
Dutch faster when reading is a small daily habit, not a textbook.

## Stack

- React 19 + Vite PWA (offline reading, web push)
- Hono API on Node, served by the AWS Amplify Gen 3 Node adapter under `/api`
- Amplify Gen 3 backend: managed Postgres with row level security, email sign-in
- Gemini writes and glosses the articles
- A Cloudflare cron Worker (`cron/`) calls `/api/cron/reminders` every 15 minutes for push reminders

## Run it locally

Needs Node 22.12+, Bun, Docker and AWS CLI v2.

```bash
bun install
aws amplifygen3 local run
```

`local run` starts Postgres, sign-in and the Vite dev server, which also serves the API. Set `GEMINI_API_KEY`,
`VAPID_SUBJECT`, `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in your shell first (`bun run vapid` makes VAPID keys).

## Checks

```bash
bun run test && bun run typecheck && bun run lint && bun run deadcode
```

## Licence

MIT
