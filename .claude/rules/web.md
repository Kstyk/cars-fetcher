---
paths:
  - "apps/web/**"
---

# Web

- The `@/` alias points to `apps/web/src`. Shared primitives live in `src/components/ui`, not in the unused `apps/web/@/` directory.
- Call the API through `apiFetch` (`lib/api.ts`), which handles token refresh. Put queries and mutations in `lib/queries.ts`.
- Page filters live in the URL. A new listing filter touches `router.tsx` (type and parser), `pages/listings.tsx`, and the API's `listings.schemas.ts` and `listings.service.ts`.
- Tailwind v4 has no config file; tokens are in `src/styles.css`. The style is neobrutalism: thick borders, hard offset shadows.
- Support light and dark mode and phone widths.
- Never leave compiled `.js` next to `.ts`/`.tsx` sources: Vite would serve the stale file.
