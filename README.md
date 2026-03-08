# Sports Centre

Sports carnival platform for schools, focused on house engagement, live scoring, champions, records, and billboard publishing.

## Workspace Layout

- `apps/api`: Fastify API, scoring integration, public endpoints, Prisma schema
- `apps/web-admin`: Admin operations shell (dashboard + meet builder routes)
- `apps/web-field`: Mobile field-entry shell
- `apps/web-public`: Public live results shell
- `packages/domain`: Shared domain contracts
- `packages/scoring`: Place-based scoring engine
- `packages/ui`: Shared UI tokens
- `implementation-plan.md`: Delivery plan mapped to product specification

## Quick Start

1. Install dependencies:

```bash
corepack pnpm install
```

2. Start all apps:

```bash
corepack pnpm dev
```

3. Start only API:

```bash
corepack pnpm --filter @sports-centre/api dev
```

API default port: `4000`

## Authentication Headers (Current)

API routes under `/api/v1/*` except `/api/v1/health` and `/api/v1/public/*` require identity headers:

- Preferred: `x-user-id` (must match seeded user id)
- Fallback: `x-user-role` and `x-organisation-id`

Role checks are enforced per endpoint (admin/director/teacher/official etc).

## API Demo Flow

1. Seed demo data:

```bash
curl -X POST http://localhost:4000/api/v1/seed/demo
```

2. Check auth context with one seeded user id:

```bash
curl http://localhost:4000/api/v1/auth-context -H "x-user-id: <seeded-user-id>"
```

3. Submit event results:

```bash
curl -X POST http://localhost:4000/api/v1/results/bulk-upsert \
  -H "Content-Type: application/json" \
  -H "x-user-id: <seeded-user-id>" \
  -d '{
    "meetId": "<meet-id>",
    "eventId": "<event-id>",
    "rows": [
      { "studentId": "<student-1>", "performanceValue": 28.5, "performanceUnit": "seconds", "status": "OK" },
      { "studentId": "<student-2>", "performanceValue": 29.2, "performanceUnit": "seconds", "status": "OK" }
    ]
  }'
```

4. Read live outputs:

```bash
curl http://localhost:4000/api/v1/leaderboards/house/<meet-id> -H "x-user-id: <seeded-user-id>"
curl http://localhost:4000/api/v1/leaderboards/champions/<meet-id> -H "x-user-id: <seeded-user-id>"
curl http://localhost:4000/api/v1/alerts/records/<meet-id> -H "x-user-id: <seeded-user-id>"
```

5. Read public summary by meet code:

```bash
curl http://localhost:4000/api/v1/public/SPRING26/summary
```

## Current Implementation Status

Implemented now:

- Monorepo structure and package boundaries
- Shared domain models and scoring contracts
- Deterministic place-based scoring engine (tie handling + participation points + overrides)
- API modules:
  - setup (`organisations`, `houses`, `students`, `scoring-schemes`, `school-records`)
  - meet/event creation and operations (`lock-registrations`, `publish-event`)
  - registration with window/eligibility/max-events validation
  - bulk result ingestion and recomputation
  - house/champion leaderboards
  - record alerts and public summary/events with visibility modes
- Role-based guard layer for protected API endpoints
- Prisma schema covering core specification entities
- Initial web app shells for admin, field, and public surfaces

Next build targets:

- Persistent database adapters (replace in-memory store)
- JWT/session auth and user management UI
- Offline queueing in `web-field`
- Realtime websocket updates
- Reporting/export generation
