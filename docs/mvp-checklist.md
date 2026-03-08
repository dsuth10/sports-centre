# MVP Build Checklist

## Platform Foundation

- [x] Monorepo and workspace structure
- [x] Shared TS config and turbo pipeline
- [ ] CI pipeline config

## Backend

- [x] Fastify API skeleton
- [x] Domain modules for organisation/meet/registration/results/public
- [x] In-memory repository implementation
- [x] Place-based scoring integration
- [x] Record break alert generation
- [x] Leaderboard + champion aggregation endpoints
- [ ] Authentication and RBAC middleware
- [ ] WebSocket realtime transport

## Data Layer

- [x] Prisma schema for core entities
- [ ] Prisma repository adapters
- [ ] Migrations and seed scripts

## Frontend

- [x] Admin app shell
- [x] Field app shell
- [x] Public app shell
- [ ] Feature-complete screens and state management
- [ ] Offline queue implementation in field app

## Reporting

- [ ] Champion report generation
- [ ] Records report generation
- [ ] House standings PDF
- [ ] CSV/XLSX export

## Quality

- [ ] Unit and integration test suites
- [ ] E2E test suites
- [ ] Load/performance tests
- [ ] Security hardening checks
