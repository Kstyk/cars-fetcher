---
paths:
  - "apps/api/src/db/**"
  - "apps/api/drizzle/**"
  - "apps/api/src/modules/fetching/**"
  - "apps/api/src/modules/filters/**"
---

# Database and ingest

- Change `src/db/schema.ts`, then run `npm run db:generate`. Never edit an existing migration or `drizzle/meta`. Update `docs/ERD.md`.
- `npm run db:reset` deletes the data volume. Ask first.
- A listing is unique by `(provider, externalId)`.
- `listing_matches.removedAt` records that a listing no longer fits the filter criteria. `listings.isArchived` is an inference that it was sold. Keep them separate: narrowing a filter must never reduce historical sales.
- Archive missing listings only after a run that read every result page. A run cut short by `FETCH_MAX_PAGES` proves nothing about a sale.
- A fresh sighting reactivates a listing (`isActive`, `isArchived`).
- `filters/filter-match.ts` must follow the same "unknown never disqualifies" rule as the provider adapters.
