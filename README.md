# Pulseboard

DORA metrics dashboard for GitHub repos: deploy frequency, lead time for changes, change failure rate, time to restore.

> Work in progress. Try the demo at `/demo` (seeded sample data, no login).

## Features

- 4 DORA metric cards with DORA level
- Charts: deploys per week (succeeded vs failed), change failure rate per week, lead time distribution
- Filters for date range (7/30/90 days) and environment, kept in the URL so every view is shareable
- Deployed PR table: search, sort by lead time or date, pagination, slowest 10% and failed deploys flagged
- Server-rendered with Next.js Cache Components: static shell, filtered data streamed in
- Dark mode (no flash), mobile layout, loading skeletons, empty/error/rate-limit states
- Storybook stories for every dashboard component
- `/repos`: your synced repos (GitHub sign-in, limited to `ALLOWED_LOGINS` since data can be private), with a setup checklist until syncing is configured

## Stack

Next.js (App Router) · React · TypeScript (strict) · Tailwind CSS · Auth.js (GitHub OAuth) · Postgres + Drizzle ORM · Recharts · Zod · Vitest + MSW + Testing Library · GitHub Actions

## Run locally

```bash
pnpm install
cp .env.example .env.local   # fill in GitHub OAuth app + AUTH_SECRET
docker compose up -d         # Postgres
pnpm db:migrate
pnpm db:seed             # optional: fake repo so /repos has data
pnpm dev
```

## Scripts

| Command                                              | What             |
| ---------------------------------------------------- | ---------------- |
| `pnpm dev`                                           | Dev server       |
| `pnpm test`                                          | Unit tests       |
| `pnpm lint` / `pnpm typecheck` / `pnpm format:check` | Quality checks   |
| `pnpm build`                                         | Production build |

## How data flows

1. `GitHubClient` (`src/lib/github/client.ts`) calls the REST API with pagination, Zod validation and rate-limit errors.
2. `fetchRepoData` (`src/lib/github/sync.ts`) pulls deployments, their latest status, and the commits each deploy shipped (compare against the last successful deploy in the same environment).
3. `saveSync` stores it in Postgres (`src/lib/db`). A Vercel Cron (`/api/cron/sync`, daily) re-syncs repos listed in `TRACKED_REPOS`. Migrations run on each Vercel build (`scripts/migrate.mjs`, skipped when no DB is configured).
4. Metrics are computed from stored deployments + commits.

## How metrics are calculated

See [`src/lib/metrics/dora.ts`](src/lib/metrics/dora.ts):

- **Deploy frequency**: successful deployments per day in range.
- **Lead time**: median hours from commit to the successful deploy that shipped it.
- **Change failure rate**: failed deployments / all deployments in range.
- **Time to restore**: median hours from a failed deploy to the next successful deploy in the same environment.

## License

MIT
