---
paths:
  - "apps/api/src/**/*.ts"
---

# API

- Relative imports need the `.js` extension (ESM).
- A module in `src/modules/<domain>/` splits into `*.routes.ts` (HTTP only), `*.schemas.ts` (Zod) and `*.service.ts` (logic and database).
- Validate every input with `validate(schema, 'query' | 'body' | 'params')` and wrap async handlers in `asyncHandler`.
- Throw the `AppError` subclasses from `lib/errors.ts`; the error handler formats the response.
- Read configuration from `config/env.ts`, never `process.env`. A new variable also goes into `.env.example` and `docker-compose.yml`.
- Optional integrations (SMTP, VAPID, Google, Telegram, Anthropic) must degrade gracefully when unconfigured.
- Log with `logger` from `config/logger.ts`.
