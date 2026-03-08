# Sports Centre Application - Full Implementation Plan

## 1. Objective

Build an MVP web application that delivers the full carnival lifecycle:

1. Organisation setup
2. Meet setup and registration
3. Live results entry (mobile + central)
4. Real-time scoring, house standings, champion tracking
5. School record detection and celebration
6. Public publishing and live billboard display
7. Post-meet reports and exports

This plan implements all required elements from `sports-centre-spec.md` and targets a production-ready MVP in 10 weeks.

## 2. Scope Baseline

### 2.1 In MVP

1. Multi-tenant organisation model
2. Roles and RBAC for all listed roles
3. Students, houses, categories, meets, events, heats, registrations
4. Student self-registration and teacher manual registration
5. Mobile field entry + central results entry
6. Offline queueing for results entry with sync on reconnect
7. Configurable scoring schemes:
   - place-based
   - standards-based
   - hybrid
8. Participation points, novelty/bonus overrides, tie handling
9. Real-time house/champion dashboards
10. School records model + automatic record break alerts
11. Live billboard with layout presets and auto-refresh
12. Visibility controls: live, delayed, manual-publish, hidden
13. Public results page + meet code + QR share
14. Reports: full results, champions, records broken, house standings
15. CSV/Excel export and printable PDFs

### 2.2 Explicitly out for MVP

1. Advanced analytics
2. SIS/LMS deep integrations
3. Automatic interschool progression
4. Broadcast-grade graphics tooling

## 3. Assumptions

1. Single school per organisation in MVP (multi-organisation model still supported).
2. Authentication via email/password + optional magic link.
3. Browser support: current Chrome, Edge, Safari, Firefox.
4. Results entry offline support is limited to data capture and deferred sync, not full offline admin.
5. One production region initially.
6. Team capacity: 4 engineers, 1 product designer, 1 QA, 0.5 DevOps.

## 4. Recommended Technical Architecture

### 4.1 Monorepo

1. `apps/web-admin` (React + Next.js): admin, director, teacher, results tent, commentator.
2. `apps/web-field` (PWA): mobile-first field entry and offline queue.
3. `apps/web-public` (Next.js): public results and billboard displays.
4. `apps/api` (NestJS or Fastify + TypeScript): REST API + realtime gateway.
5. `packages/domain`: shared domain types, validation schemas, scoring contracts.
6. `packages/ui`: shared UI primitives and theme tokens (Tailwind CSS + Shadcn/UI for premium aesthetics).
7. `packages/scoring`: deterministic scoring engine library supporting split-points/all-awarded logic.
8. `packages/reports`: PDF/CSV/Excel generation helpers.

### 4.2 Core Infrastructure

1. PostgreSQL (primary relational store)
2. Redis (cache, websocket pub/sub, job queues)
3. Object storage for logos/photos/report files
4. Background workers (BullMQ or equivalent)
5. WebSockets (Socket.IO) for live updates
6. CDN for public assets and billboard endpoints

### 4.3 Architecture Pattern

1. Modular monolith for MVP, not microservices.
2. Domain modules with clean boundaries:
   - identity
   - organisation
   - meet
   - registration
   - results
   - scoring
   - records
   - publishing
   - reporting
3. Event-driven internal workflow using domain events:
   - `results.saved`
   - `results.corrected`
   - `scoring.recomputed`
   - `record.broken`
   - `leaderboard.updated`

### 4.4 Deployment Containerization
1. **Docker & Docker Compose**: Each application and infrastructure service (Postgres, Redis) will be containerized.
2. **Portability**: This allows the entire stack to be deployed similarly on a local school server, a VPS, or a cloud provider.

## 5. Data Model Implementation Plan

Implement the entities from Section 3 and Section 8 of the spec as first-class tables with strict foreign keys.

### 5.1 Primary Tables

1. `organisations`, `houses`, `categories`, `students`, `users` (Roles: Admin, Meet Director, Teacher, Official, Results Tent Admin, Commentator, Student, Viewer, House Captain)
2. `meets`, `events`, `heats`, `competitor_entries`, `registrations`
3. `results`, `result_attempts` (for multi-attempt events)
4. `scoring_schemes`, `scoring_overrides`
5. `house_points_summaries`, `champion_summaries`
6. `school_records`, `record_alerts`
7. `billboard_sessions` (segmenting morning/afternoon feeds)
8. `competitor_numbers`
9. `audit_logs`

### 5.2 Key Design Rules

1. Tenant isolation on all domain tables with `organisation_id`.
2. Immutable result audit trail:
   - mutable current row for fast reads
   - append-only change log for compliance and recovery
3. Deterministic scoring snapshots:
   - persist awarded points at calculation time
   - store scoring scheme version hash for replay/debug
4. Optimized read models for live dashboards:
   - materialized summaries refreshed on event completion and correction

## 6. API and Service Surface

### 6.1 Identity and RBAC

1. `POST /auth/login`
2. `POST /auth/logout`
3. `POST /auth/refresh`
4. `GET /me/permissions`

### 6.2 Organisation and Setup

1. `POST /organisations`
2. `GET/POST/PATCH /houses`
3. `GET/POST/PATCH /categories`
4. `POST /students/import-csv`
5. `GET /students/export-csv`
6. `GET/POST/PATCH /scoring-schemes`
7. `GET/POST/PATCH /school-records`

### 6.3 Meets and Events

1. `GET/POST/PATCH /meets`
2. `POST /meets/:id/publish`
3. `POST /meets/:id/lock-registrations`
4. `GET/POST/PATCH /events`
5. `GET/POST/PATCH /heats`
6. `POST /events/:id/seed`

### 6.4 Registration

1. `POST /registrations`
2. `PATCH /registrations/:id`
3. `POST /registrations/bulk` (teacher drag-and-drop operations)
4. `GET /meets/:id/eligibility/:studentId`

### 6.5 Results and Scoring

1. `POST /results/bulk-upsert`
2. `PATCH /results/:id` (corrections)
3. `POST /events/:id/recompute`
4. `GET /leaderboards/house`
5. `GET /leaderboards/champions`
6. `GET /alerts/records`

### 6.6 Publishing and Public

1. `GET /public/:meetCode/summary`
2. `GET /public/:meetCode/events`
3. `GET /public/:meetCode/champions`
4. `GET /public/:meetCode/records`
5. `GET /public/:meetCode/billboard`

### 6.7 Reports

1. `POST /reports/full-meet`
2. `POST /reports/champions`
3. `POST /reports/records-broken`
4. `POST /reports/house-standings`
5. `GET /exports/:meetId/csv`
6. `GET /exports/:meetId/xlsx`

## 7. Frontend Delivery Plan

### 7.1 Web Admin App

1. Admin dashboard
2. Organisation setup
3. Meet builder wizard
4. Registration management
5. Central results entry console
6. Live operations dashboard
7. Commentator Dashboard (Live standings & record alerts)
8. Billboard Layout Preset Manager
9. Reporting center

### 7.2 Field Entry PWA

1. Assigned event list
2. Heat result entry optimized for touch + keyboard
3. DNS/DNF/DSQ and notes
4. Offline queue with retry and conflict handling
5. Sync status indicators

### 7.3 Public and Billboard App

1. Public results page with filters
2. House standings
3. Champion boards
4. Records broken feed with celebration animations
5. Full-screen billboard modes with configurable sections and realtime socket updates

## 8. Phased Roadmap (10 Weeks)

### 8.1 Phase 0 - Foundation (Week 1)

Deliverables:

1. Monorepo scaffolding and CI pipeline
2. Environment setup (dev/stage/prod)
3. Auth + RBAC skeleton
4. Initial database schema and migration framework
5. UI design system baseline and component library seed

Exit criteria:

1. Login works for seeded admin users
2. CI runs lint, tests, type-check, migrations
3. Deployment to staging succeeds

### 8.2 Phase 1 - Core Setup Domain (Week 2)

Deliverables:

1. Organisation settings
2. Houses and categories CRUD
3. Student CSV import/export
4. User management and role assignment
5. School records CRUD
6. Scoring scheme CRUD including place-based config editor

Exit criteria:

1. School admin can fully configure organisation setup
2. CSV import validates and reports row-level errors

### 8.3 Phase 2 - Meet Builder and Registration (Weeks 3-4)

Deliverables:

1. Meet creation wizard
2. Event and heat management
3. Registration windows and constraints
4. Student self-registration flow
5. Teacher registration board (drag-and-drop)
6. Seeding and start list generation
7. Registration lock flow and printable backup sheets

Exit criteria:

1. End-to-end registration from student and teacher paths works
2. Conflict and eligibility validation is enforced

### 8.4 Phase 3 - Results Entry and Scoring Engine (Weeks 5-6)

Deliverables:

1. Mobile field results entry PWA
2. Central results entry console
3. Offline queue and sync reconciliation
4. Scoring engine v1:
   - place-based (including split-points and all-awarded tie-handling)
   - standards-based
   - hybrid
   - tie handling presets
   - participation points (automatic bonus per entry)
   - event-level overrides and novelty point support
5. Live house/champion summary computation (Points/Standings)
6. Result correction with automatic recompute

Exit criteria:

1. Scores update in real time after any result change
2. Offline submissions sync correctly when connection returns
3. Scoring test suite covers all tie and override paths

### 8.5 Phase 4 - Records, Publishing, Billboard (Weeks 7-8)

Deliverables:

1. Record comparison and alert generation
2. Record celebration feed and animations
3. Public results portal with visibility modes
4. Meet code access and QR generation
5. Billboard configuration and full-screen layouts
6. Realtime websocket updates to all viewers

Exit criteria:

1. Record break events trigger correctly and appear on live feeds with animations
2. Billboard updates under target refresh interval (WebSocket fan-out)
3. Visibility mode rules are enforced end-to-end

### 8.6 Phase 5 - Reporting, Hardening, Pilot (Weeks 9-10)

Deliverables:

1. Champion, records, house standings, full meet reports (PDF)
2. CSV and Excel exports
3. Audit logs for critical operations
4. Security hardening and permissions audit
5. Load and resilience testing
6. UAT with pilot school dataset
7. Production readiness checklist and runbook

Exit criteria:

1. All mandatory reports generated correctly
2. UAT sign-off completed
3. Go-live checklist completed

## 9. Detailed Work Breakdown by Epic

### 9.1 Epic A - Identity, RBAC, and Tenant Isolation

Stories:

1. Implement role matrix per spec roles
2. Meet-scoped permissions
3. Auth session lifecycle and secure token handling

Acceptance:

1. Every endpoint enforces organisation and role checks
2. Unauthorized access is blocked and audited

### 9.2 Epic B - Setup and Data Management

Stories:

1. Manage houses, categories, students, users
2. CSV import/export with validation
3. Define scoring schemes and school records

Acceptance:

1. Admin can complete full pre-meet setup without manual DB edits

### 9.3 Epic C - Meet Program and Registration

Stories:

1. Meet builder wizard
2. Event/heat definitions including attempts and aggregation method
3. Student and teacher registration flows
4. Seeding and competitor entry generation (lanes/positions)
5. Registration lock flow and printable backup sheets

Acceptance:

1. Eligible students can register within limits
2. Teachers can bulk-register and resolve conflicts

### 9.4 Epic D - Results Ingestion

Stories:

1. Mobile field entry
2. Central result tent entry and corrections
3. DNS/DNF/DSQ and place-only input
4. Offline queue and synchronization

Acceptance:

1. Ingest rate supports active carnival operations without lag
2. Corrections reflow to all downstream aggregates

### 9.5 Epic E - Scoring, Leaderboards, and Champions

Stories:

1. Config-driven scoring engine
2. House and category aggregation
3. Champion calculation by category and gender
4. Recompute triggers and deterministic outputs

Acceptance:

1. Scoring/Points outputs match reference test fixtures
2. Standings/Leaderboards are updated in realtime after result changes

### 9.6 Epic F - Records and Celebration

Stories:

1. Record baseline management
2. Detection logic per event/category/gender
3. Record alert feed for director, commentator, and spectator dashboard

Acceptance:

1. New record event created exactly once per true record break
2. Old/new values and holder details are preserved

### 9.7 Epic G - Public Experience and Billboard

Stories:

1. Public meet pages with filter controls
2. Visibility mode enforcement
3. Billboard layout presets and rotation
4. Multi-display support by session

Acceptance:

1. Public pages are read-only and privacy controls are respected
2. Billboard refreshes smoothly under load

### 9.8 Epic H - Reporting and Exports

Stories:

1. Generate printable reports
2. CSV/XLSX exports for archiving
3. Ceremony-ready champion and records outputs

Acceptance:

1. Outputs are accurate, formatted, and ceremony-ready

## 10. Requirement Traceability Matrix

| Role Matrix and Permissions | A | RBAC matrix tests (including Commentator/House Captain) |
| Organisation setup | B | CRUD integration tests |
| Meet creation/config | C | wizard e2e tests |
| Student registration | C | student portal e2e tests |
| Teacher drag-drop registration | C | UI interaction tests |
| Pre-meet operations | C, H | report generation tests |
| Live results entry mobile | D | PWA e2e + offline sync tests |
| Central results entry | D | keyboard flow e2e tests |
| Points/Standings/Champions | E | scoring fixture and property tests |
| Record tracking/animations | F | rule tests + realtime socket tests |
| Live billboard presets | G | snapshot + perf tests |
| Publishing/visibility control | G | access mode integration tests |
| Post-meet reporting | H | ceremony output comparison tests |

## 11. Test Strategy

### 11.1 Automated

1. Unit tests:
   - scoring engine
   - record detection
   - eligibility rules
2. Integration tests:
   - API modules with database
   - async job workflows
3. End-to-end tests (Playwright):
   - admin setup
   - student registration
   - teacher drag-drop registration
   - field entry and sync
   - public billboard updates
4. Contract tests for public endpoints
5. Load tests for:
   - result ingestion bursts
   - websocket fan-out

### 11.2 Manual and UAT

1. Simulated carnival day dry run
2. Offline/online toggling drills
3. Correction and rollback scenarios
4. Ceremony report validation with stakeholders

## 12. Non-Functional Targets

1. API p95 latency under 300 ms for standard reads
2. Result save to leaderboard visibility under 2 seconds p95
3. Billboard refresh interval configurable to 5 seconds default
4. Support 300 concurrent public viewers per active meet in MVP target profile
5. Zero data loss for accepted result submissions
6. RPO under 15 minutes, RTO under 60 minutes

## 13. Security and Compliance Controls

1. Enforce HTTPS and secure cookies
2. RBAC checks at API boundary (Role-based access for Admin, Director, Teacher, Commentator, etc.)
3. Audit log events for:
   - result creation/edit
   - points recalculation
   - visibility mode changes
   - user role changes
4. PII minimization on public endpoints
5. Optional surname masking and student privacy flags
6. Dependency scanning, secret scanning, and periodic penetration testing

## 14. DevOps and Release Plan

### 14.1 Environments

1. Local
2. Staging
3. Production

### 14.2 CI/CD

1. PR checks: lint, type-check, tests, migration validation
2. Main branch deploy to staging
3. Tagged release deploy to production
4. Blue/green or canary rollout for production API

### 14.3 Observability

1. Structured logs with request correlation IDs
2. Metrics:
   - API latency and error rate
   - websocket connections
   - job queue lag
   - sync retry counts
3. Alerts for high error rates, queue backlog, and websocket disruption

## 15. Risks and Mitigations

1. Offline sync conflict complexity
   - Mitigation: single-writer lock per event/heat + deterministic merge rules.
2. Scoring rule ambiguity for edge cases
   - Mitigation: executable scoring spec fixtures signed off before coding complete.
3. Real-time load spikes on carnival day
   - Mitigation: cache read models + websocket fan-out via Redis pub/sub.
4. Data quality issues from CSV imports
   - Mitigation: strict validation + error download + partial import reporting.
5. Ceremony report correctness pressure
   - Mitigation: freeze/finalize workflow with reconciliation checklist.

## 16. Definition of Ready and Done

### 16.1 Definition of Ready (Story)

1. Clear acceptance criteria
2. API contract and UX states defined
3. Dependencies identified
4. Test strategy listed

### 16.2 Definition of Done (Story)

1. Code complete and reviewed
2. Automated tests passing
3. Audit and permission checks included
4. Observability hooks included
5. Documentation updated
6. Product owner acceptance passed

## 17. Immediate Next Execution Steps

1. Approve this implementation plan and stack choices.
2. Create initial monorepo scaffold and CI pipeline.
3. Implement Phase 0 tasks and seed sample dataset.
4. Begin Phase 1 (organisation setup and imports) with test-first scoring config contracts.

## 18. Local & Hybrid Deployment Strategy

To support hosting within a school's local network (LAN) as well as online, the following strategy is implemented:

### 18.1 Local Network Hosting (LAN)
1. **Local Server Appliance**: A dedicated PC or server on the school LAN running the Docker Compose stack.
2. **Static IP / mDNS**: Assign a static IP to the server or use mDNS (`sportscentre.local`) for easy device discovery.
3. **Local SSL (Critical)**: Use `mkcert` or a locally trusted CA to provide HTTPS over the LAN. This is mandatory for PWA features (Offline Sync, Service Workers) and camera access (for QR scanning).
4. **Offline Resilience**: The PWA (Section 7.2) allows officials to continue entry if the local server or Wi-Fi temporarily drops.

### 18.2 Online/VPS Hosting
1. **Standard VPS Deployment**: Deploy the same Docker images to a provider like DigitalOcean or AWS.
2. **Production SSL**: Automated via Let's Encrypt (Caddy or Nginx reverse proxy).
3. **Public Access**: Parents and spectators access the `web-public` app via a standard domain name.

### 18.3 Hybrid / Cloud-Sync (Future Phase)
1. **Data Bridge**: Support for periodic sync from a local "On-Day" server to a central cloud "Archive" for long-term storage and parent viewing.
