---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "apps/api/test/**"
  - "apps/web/src/test/**"
---

# Testing

- API unit tests (`*.test.ts`): pure logic, no database.
- API integration tests (`*.integration.test.ts`): real Express and a disposable Postgres from testcontainers. No database mocks. Files run sequentially because they share one container.
- Web tests: Testing Library in jsdom, network intercepted with MSW. Do not mock hooks.
- Type-check API tests with `npm run typecheck:test --workspace @cars-fetcher/api`.
