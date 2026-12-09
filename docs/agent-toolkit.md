# AWS Agent Toolkit: the `aws-amplify` skill

This app was built with Claude Code and the `aws-amplify` skill from the AWS Agent Toolkit.

| Item | Value |
| --- | --- |
| Skill | `aws-amplify` (Amplify Gen 3 and Gen 2) |
| Skill version | `v3` (from the skill's `.aws-skill-metadata`) |
| Agent | Claude Code |
| Install location | `~/.claude/skills/aws-amplify/` (`SKILL.md` plus `references/`) |
| CLI it drives | `aws amplifygen3` in the AWS CLI |

## What the skill did

Each line points to the part of this repository that came out of it.

| Task | Skill reference | Result in this repository |
| --- | --- | --- |
| Pick Gen 3 and scaffold the app | `getting-started.md`, `core-app.md` | `amplify.jsonc` |
| Run the Hono API on Node | `getting-started.md` (adapters) | `deploy.build` in `amplify.jsonc`, `server/main.ts` |
| Client routes behind the Node adapter | `core-routes.md` | the `routes` rewrites in `amplify.jsonc` |
| Email sign-in with verification | `backend-auth-config.md`, `backend-auth-signup-email.md` | `backend.auth` in `amplify.jsonc` |
| Tables with grants, row level security and policies | `backend-migrations-create.md`, `backend-auth-grants-rls.md` | `migrations/` |
| Local stack with Postgres, sign-in and a mail catcher | `backend-local-run.md` | `aws amplifygen3 local run` in the README |
| Publishable key in the browser, service key on the server only | `backend-auth-keys.md` | `src/` uses the publishable key; `server/` keeps the rest |
| Environments, secrets and deploys | `core-env.md`, `core-var.md`, `deployment-deploy.md` | preview and production on `lichtpuntje.amplify.app` |
| Debug from evidence | `debugging.md`, `troubleshooting.md` | the firewall User-Agent rule and the route rewrites, see `docs/decisions.md` |

## Rules from the skill that this project keeps

- Production deploys wait for an explicit yes from the owner.
- Every table gets its grants, row level security and policies in its own migration. RLS is never turned off.
- Secrets live in Amplify secrets (`var set --secret`), never in code or in `VITE_*` variables.
- `.secrets/` is never committed.

`docs/decisions.md` records each decision and why.
