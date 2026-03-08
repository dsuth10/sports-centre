# API Notes

## Design

- `apps/api` currently uses an in-memory store for speed of development and deterministic tests.
- The Prisma schema is ready for migration to Postgres persistence.
- All write endpoints return immediate computed summaries for operations workflows.
- Non-public routes enforce role checks using request headers.

## Auth Model (Current)

Use either:

- `x-user-id` (preferred, resolved from seeded users), or
- `x-user-role` + `x-organisation-id`

This is a bridge auth layer for MVP development before full JWT/session auth.

## Endpoints (Current)

Public:

- `GET /api/v1/health`
- `GET /api/v1/public/:meetCode/summary`
- `GET /api/v1/public/:meetCode/events`

Protected:

- `GET /api/v1/auth-context`
- `POST /api/v1/seed/demo`
- `GET/POST /api/v1/organisations`
- `GET/POST /api/v1/houses`
- `GET/POST /api/v1/students`
- `GET/POST /api/v1/scoring-schemes`
- `GET/POST /api/v1/school-records`
- `GET/POST /api/v1/meets`
- `PATCH /api/v1/meets/:meetId/status`
- `POST /api/v1/meets/:meetId/lock-registrations`
- `POST /api/v1/meets/:meetId/publish-event/:eventId`
- `GET /api/v1/meets/:meetId/eligibility/:studentId`
- `GET/POST /api/v1/events`
- `GET/POST /api/v1/registrations`
- `POST /api/v1/registrations/bulk`
- `POST /api/v1/results/bulk-upsert`
- `GET /api/v1/leaderboards/house/:meetId`
- `GET /api/v1/leaderboards/champions/:meetId`
- `GET /api/v1/alerts/records/:meetId`

## Upgrade Plan

1. Replace header-based auth with JWT/session auth and persisted users.
2. Swap in-memory store with repository interfaces backed by Prisma.
3. Add websocket broadcasting for leaderboard and alert updates.
4. Add reporting/export endpoints and background jobs.
