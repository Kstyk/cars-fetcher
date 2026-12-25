@AGENTS.md

# Cars Fetcher

Aggregator of Polish car adverts (Otomoto, OLX, autoplac.pl, FindCar, Sprzedajemy.pl).
npm workspaces monorepo, Node >= 22, ESM, TypeScript.

- `apps/api` - Express 5, Drizzle, PostgreSQL 17, node-cron scheduler, scrapers
- `apps/web` - React 19, Vite 7, TanStack Router/Query, Tailwind v4

## Commands

```bash
npm run dev               # api :4000, web :5180
npm run typecheck         # both apps
npm test                  # unit tests, both apps, no Docker needed
npm run test:integration  # api only, needs a running Docker daemon
npm run db:up             # Postgres only
npm run db:generate       # new migration after editing schema.ts
npm run db:migrate
```

Append `--workspace @cars-fetcher/api` or `--workspace @cars-fetcher/web` for scripts of one app.

## Conventions

- User-facing text (UI, API error messages, notifications) is Polish. Identifiers and code comments are English.
- Comments explain why, not what.
- `README.md` (Polish) and `README.en.md` (English) mirror each other: update both.
- The Stop hook (`scripts/docker-deploy.sh`) rebuilds the Docker stack when application sources changed. Do not rebuild by hand.

Area-specific rules live in `.claude/rules/` and load when matching files are read.
