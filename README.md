# Pulseboard

**How fast and how safely does your team ship?** Pulseboard reads deployments, commits and pull requests from GitHub and turns them into the four [DORA metrics](https://dora.dev/guides/dora-metrics-four-keys/): deploy frequency, lead time for changes, change failure rate and time to restore.

[![CI](https://github.com/ozamorowski/pulseboard/actions/workflows/ci.yml/badge.svg)](https://github.com/ozamorowski/pulseboard/actions/workflows/ci.yml)

**Live demo:** open `/demo` on the deployed app. It uses seeded sample data, so no login is needed.

![Pulseboard dashboard](docs/screenshots/dashboard-light.png)

<table>
  <tr>
    <td width="70%"><img src="docs/screenshots/dashboard-dark.png" alt="Dark mode" /></td>
    <td width="30%"><img src="docs/screenshots/mobile.png" alt="Mobile layout" /></td>
  </tr>
  <tr>
    <td align="center">Dark mode</td>
    <td align="center">Mobile</td>
  </tr>
</table>

## Why I built it

I wanted one project that shows production-grade React and Next.js work on a real problem. I also have analytics and DevOps experience, and delivery metrics sit where those two meet. Engineering managers ask "are we shipping faster?" and the answer is usually a gut feeling. Pulseboard answers it from data the team already has in GitHub.

## Features

- **4 DORA metric cards** with an overall DORA level (elite, high, medium, low)
- **Charts:** deploys per week (succeeded vs failed), change failure rate per week, lead time distribution
- **Filters** for date range (7/30/90 days) and environment. They live in the URL, so every view is a shareable link.
- **Deployed PR table:** search, sort by lead time or date, pagination. The slowest 10% of PRs and PRs with failed deploys are flagged.
- **Your repos** (`/repos`): real synced data behind GitHub sign-in, limited to an allow-list because data can come from private repos. Until syncing is configured, the page shows a setup checklist.
- **Polish:** dark mode with no flash on load, mobile layout, loading skeletons, and empty, error, rate-limit and 404 states

## Architecture

```mermaid
flowchart LR
  subgraph GitHub
    API[REST API<br/>deployments, statuses,<br/>compare, PRs]
  end

  subgraph Vercel
    CRON[Vercel Cron<br/>daily] --> SYNC["/api/cron/sync"]
    SYNC --> CLIENT[GitHubClient<br/>pagination, Zod,<br/>rate-limit errors]
    CLIENT --> API
    SYNC --> STORE[(Postgres<br/>Neon + Drizzle)]

    subgraph App["Next.js App Router"]
      DEMO["/demo<br/>seeded data"]
      REPOS["/repos/[owner]/[repo]<br/>auth + allow-list"]
      DASH[Dashboard<br/>Server Components]
      CHARTS[Charts<br/>Client Components]
    end

    STORE --> REPOS
    DEMO --> DASH
    REPOS --> DASH
    DASH --> CHARTS
    METRICS[metrics/<br/>pure functions] --> DASH
  end

  USER((Browser)) --> App
```

1. **Sync.** A daily Vercel Cron calls `/api/cron/sync`, which is protected by `CRON_SECRET`. For each repo in `TRACKED_REPOS`, it pulls deployments, their latest status, the commits each deploy shipped and the PR behind it.
2. **Store.** Data is upserted into Postgres, so re-running a sync is safe. Migrations run on every Vercel build and are skipped when no database is configured.
3. **Compute.** Metrics are pure functions over deployments and commits (`src/lib/metrics`), fully unit-tested and shared by the demo and real data.
4. **Render.** Pages are Server Components using Next.js Cache Components. The static shell is prerendered, and the filtered data streams in under `<Suspense>`. Only the charts and the theme toggle ship client JavaScript.

## Technical decisions

| Decision                                                              | Why                                                                                                                                                                                             |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js App Router + Cache Components**                             | Most of the page is static and prerendered. Only data that depends on search params or the session streams in at request time. Filters are plain links, so they work without client JavaScript. |
| **State in the URL, parsed with Zod**                                 | Shareable views for free. Bad values fall back to defaults instead of throwing (`?days=45` shows 30 days).                                                                                      |
| **Commits per deploy = compare against the last _successful_ deploy** | If a deploy fails and a fix ships later, the fix deploy also counts the commits the failed one tried to ship. Lead time stays honest.                                                           |
| **Server-side `GITHUB_TOKEN` for sync, `read:user` for sign-in**      | Users never grant repo access to the app. Sign-in only identifies who is looking.                                                                                                               |
| **Allow-list (`ALLOWED_LOGINS`) for synced data**                     | Synced repos can be private. The demo shows the full product without exposing anything.                                                                                                         |
| **Deterministic seeded demo data**                                    | The same numbers on every load, so the demo can be prerendered, screenshotted and tested with E2E assertions.                                                                                   |
| **Drizzle + postgres.js**                                             | Typed SQL without a heavy ORM. Migrations are checked into the repo.                                                                                                                            |
| **Class-based dark mode with an inline script**                       | Theme is applied before first paint (no flash). It follows the system setting until the user picks one.                                                                                         |

### How metrics are calculated

- **Deploy frequency:** successful deployments per day in range
- **Lead time:** median hours from commit to the successful deploy that shipped it
- **Change failure rate:** failed deployments divided by all deployments in range
- **Time to restore:** median hours from a failed deploy to the next successful deploy in the same environment

## Testing

| Layer       | Tool              | What                                                                             |
| ----------- | ----------------- | -------------------------------------------------------------------------------- |
| Unit        | Vitest            | Metric math, series and histograms, filters, demo data, formatting               |
| API         | Vitest + MSW      | GitHub client pagination and rate limits, sync mapping                           |
| Integration | Vitest + Postgres | Store round-trip (runs against a Postgres service in CI)                         |
| Component   | Testing Library   | PR table, dashboard states, theme toggle                                         |
| E2E         | Playwright        | Filters, sorting, search, pagination, dark mode, auth gate, 404, mobile overflow |
| Visual      | Storybook         | Every dashboard component, light and dark                                        |

CI (GitHub Actions) runs lint, typecheck, Prettier, unit and integration tests, the production build, the Storybook build and the E2E tests on every push.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Recharts · Auth.js (GitHub OAuth) · Postgres (Neon) + Drizzle ORM · Zod · Vitest · Testing Library · MSW · Playwright · Storybook · GitHub Actions · Vercel

## Run locally

```bash
pnpm install
cp .env.example .env.local   # AUTH_SECRET + GitHub OAuth app
docker compose up -d         # Postgres
pnpm db:migrate
pnpm db:seed                 # optional: fake repo so /repos has data
pnpm dev                     # http://localhost:3000/demo
```

| Command                                                 | What                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------- |
| `pnpm dev`                                              | Dev server                                                           |
| `pnpm test`                                             | Unit and integration tests (DB tests run when `DATABASE_URL` is set) |
| `pnpm test:e2e`                                         | Playwright E2E (run `pnpm build` first)                              |
| `pnpm storybook`                                        | Component explorer on :6006                                          |
| `pnpm lint` / `pnpm typecheck` / `pnpm format:check`    | Quality checks                                                       |
| `pnpm db:generate` / `pnpm db:migrate` / `pnpm db:seed` | Migrations and seed data                                             |

## Deploy your own

1. Import the repo in Vercel and add a Neon database. It sets `DATABASE_URL`.
2. Create a GitHub OAuth app with callback `https://<app>/api/auth/callback/github`. Set `AUTH_SECRET`, `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`.
3. To sync real repos, also set `GITHUB_TOKEN` (a fine-grained token with read-only Contents, Deployments and Pull requests), `TRACKED_REPOS`, `CRON_SECRET` and `ALLOWED_LOGINS`.
4. Open `/repos`. It lists anything still missing.

Pulseboard reads [GitHub Deployments](https://docs.github.com/en/rest/deployments). Most CD tools create them (Vercel, GitHub Actions environments, Argo CD notifications).

## License

MIT
