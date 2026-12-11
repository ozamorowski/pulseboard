# Pulseboard

DORA metrics dashboard for GitHub repos: deploy frequency, lead time for changes, change failure rate, time to restore.

> Work in progress. Live demo coming soon.

## Stack

Next.js (App Router) · React · TypeScript (strict) · Tailwind CSS · Auth.js (GitHub OAuth) · Vitest + Testing Library · GitHub Actions

## Run locally

```bash
pnpm install
cp .env.example .env.local   # fill in GitHub OAuth app + AUTH_SECRET
pnpm dev
```

## Scripts

| Command                                              | What             |
| ---------------------------------------------------- | ---------------- |
| `pnpm dev`                                           | Dev server       |
| `pnpm test`                                          | Unit tests       |
| `pnpm lint` / `pnpm typecheck` / `pnpm format:check` | Quality checks   |
| `pnpm build`                                         | Production build |

## How metrics are calculated

See [`src/lib/metrics/dora.ts`](src/lib/metrics/dora.ts):

- **Deploy frequency**: successful deployments per day in range.
- **Lead time**: median hours from commit to the successful deploy that shipped it.
- **Change failure rate**: failed deployments / all deployments in range.
- **Time to restore**: median hours from a failed deploy to the next successful deploy in the same environment.

## License

MIT
