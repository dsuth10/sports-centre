# Sports Tracker Web Application - HousePlay-Focused Specification

## Executive Summary

This document specifies a web-based School Sports Tracker application that manages school swimming, athletics, cross-country and other carnival-style events, with a **strong emphasis on house/team engagement, real-time champion tracking, record celebration, and live billboard displays**. The application is inspired by HousePlay's approach to making house competitions visible, exciting and immediate, while maintaining all core functionality for registration, results entry, flexible scoring, and publishing.

The design prioritises:
- **House/team engagement** via live leaderboards and progress tracking
- **Record celebration** with automatic alerts and historical record tracking
- **Champion visibility** through real-time champion dashboards and ceremony support
- **Live carnival billboard displays** for in-venue spectator excitement
- **Flexible grouping** by age, grade, or custom categories
- **Multi-attempt event handling** with best/average aggregation
- **Responsive UX** across mobile field entry, tablet admin, and desktop orchestration

---

## 1. Goals and Scope

### 1.1 Primary goals

- Enable schools to run swimming, athletics, cross-country and similar meets without paper-based scoring or ad-hoc spreadsheets.
- Create **maximum house/team engagement** through real-time visibility of standings, records and champions at every moment during the carnival.
- Support live entry at the event (mobile-friendly) and centralised entry in a results tent, with offline tolerance.
- Provide **flexible scoring systems** with emphasis on place-based scoring, configurable points tables, participation points, and novelty/bonus rules.
- Provide student self-registration plus fast manual registration tools for teachers.
- Publish real-time results and **dynamic carnival billboards** to displays and spectators with optional result hiding until ready.
- **Automatically track school records** and celebrate when records are broken during live competition.
- **Facilitate house/champion ceremonies** with printable champion lists, records lists, and standings summaries.

### 1.2 Out-of-scope for initial version

- Advanced analytics (judge consistency metrics, scoring distributions).
- Deep integration with external SIS/LMS or parent communication platforms.
- Automatic progression of students to regional/inter-school meets (initial; can extend later).
- Instant replay or broadcast GFX overlay (production tool level; consider Phase 2).

---

## 2. User Roles and Permissions

### 2.1 Roles

- **School Admin / Sports Coordinator**
  - Configures the organisation, imports students, defines houses/teams, sets up meets and scoring systems, manages user access, defines school records.
- **Meet Director / Carnival Organiser**
  - Manages a specific meet: sets event program, registration rules, seeding, publishes results, coordinates timings.
- **Teacher / Official**
  - Manages registrations for their class/group, performs results entry on the day, views operational dashboards and standings.
- **Official / Timekeeper / Measurer**
  - Records raw performance data (times, distances, places) from field/pool via mobile device.
- **Results Tent Admin / Result Verifier**
  - Central results entry and correction from backup sheets or verification of field entries.
- **Commentator / MC**
  - Views real-time standings, records broken, and champion status for on-mic commentary and ceremony coordination (optional role).
- **Student**
  - Logs in to view upcoming meets, self-registers for events, views personal results and records.
- **Parent / Community Viewer**
  - Accesses read-only live results, leaderboards, records and celebration feeds via public meet code or URL; no login required.
- **House Captain / House Ambassador** (optional)
  - Sees real-time house standings and can relay to students/supporters; may have minimal admin access for house-specific news/updates.
- **System Administrator (Platform Owner)**
  - Manages multi-tenant deployment, billing, global configuration and support (primarily for SaaS context).

### 2.2 Permissions model

- Role-based access control, scoped to an organisation (school) and one or more meets.
- Fine-grained rights such as: manage organisation, configure scoring, create/edit meets, manage registrations, enter results, publish/hide results, view reports, manage users.

---

## 3. Core Data Model

### 3.1 Key entities

#### Organisation
- `id`, `name`, `logoUrl`, `timezone`, `address`, `settings`
- Hosts multiple schools or sub-organisations (e.g., primary vs secondary).

#### House / Team
- `id`, `organisationId`, `name`, `colour`, `abbreviation`
- Each house can participate in multiple meets.
- Optional house captain user assignment.

#### Student
- `id`, `organisationId`, `firstName`, `lastName`, `dateOfBirth`, `gender`, `yearLevel`, `houseId`, `externalStudentId`
- Optional `studentNumber` for printing competitor numbers.

#### Category (Age group / Grade)
- `id`, `organisationId`, `name` (e.g., "Under 13", "Grade 7"), `type` ("age" | "grade"), `minAge`, `maxAge`, `minGrade`, `maxGrade`
- Multiple active categories per meet; students mapped to one category per meet.

#### User
- `id`, `organisationId`, `email`, `name`, `role`, `assignedMeetIds`, `status`
- Roles: admin, meet_director, teacher, official, results_tent_admin, commentator, student, viewer, house_captain.

#### Meet
- `id`, `organisationId`, `name`, `type` ("swimming" | "athletics" | "cross-country" | "generic"), `startDate`, `endDate`, `venue`
- `registrationOpenAt`, `registrationCloseAt`
- `visibilityMode` ("live" | "delayed" | "manual-publish" | "hidden")
- `status` ("planning" | "registration-open" | "live" | "completed")
- `scoringSchemeId`, `categoryIds` (which categories are active)
- `billboardDisplayEnabled`, `publicResultsCode`, `publicResultsUrl`

#### School Record
- `id`, `organisationId`, `meetId` (optional; can be across-meet), `eventId`, `categoryId`, `gender`, `performance` (time or distance), `studentName`, `studentId`, `achievedAt`, `notes`
- Used for comparison and alert logic; can be across multiple meets or within a single season.

#### Event
- `id`, `meetId`, `name`, `discipline` (track, field, swim, run, novelty, team), `distance`, `stroke`, `categoryIds` (eligible categories)
- `isRelay`, `isTeamEvent`, `numAttempts` (1 for most events, >1 for long jump, shot put, etc.)
- `attemptAggregation` ("best" | "average")
- `scoringOverrideId` (optional; can override meet-level scoring for this event)
- `order`, `scheduledStartTime` (optional)
- `status` ("scheduled" | "in-progress" | "completed")

#### Heat
- `id`, `eventId`, `number`, `scheduledTime`, `status` ("scheduled" | "in-progress" | "completed")`
- Optional: `lane_count`, `flight_count` for track/pool events.

#### StartListEntry / Competitor Entry
- `id`, `heatId`, `eventId` (optional; if event has no heats), `studentId`, `lane` (or position/order), `seedPerformance` (optional; for seeding), `seedingRank` (optional)
- Track which competitors are in which heat/lane.

#### Registration
- `id`, `meetId`, `eventId`, `studentId`, `source` ("student-self" | "teacher-manual" | "admin-import")
- `status` ("registered" | "withdrawn" | "waitlisted" | "reserve")
- `registeredAt`, `registeredByUserId`

#### Result
- `id`, `eventId`, `heatId` (if event has heats), `studentId`, `position` / `lane` / `order`
- `rawPerformance` (time string, distance string, or place number)
- `performanceValue` (numeric; parsed for sorting)
- `performanceUnit` (seconds, milliseconds, cm, m, place)
- `attemptNumber` (1, 2, 3 for multi-attempt events)
- `status` ("DNS" | "DNF" | "DSQ" | "OK" | "participation-only")
- `pointsAwarded`, `bonusPointsAwarded`, `noveltyPointsAwarded`
- `place` (computed after result entry; 1st, 2nd, 3rd, etc.)
- `isPersonalBest`, `isSchoolRecord`, `isNewRecord` (flags set during scoring)
- `enteredByUserId`, `enteredAt`, `verifiedByUserId`, `verifiedAt`
- `notes`

#### ScoringScheme
- `id`, `organisationId`, `name`, `type` ("place-based" | "standards-based" | "hybrid")
- `configurationJson` (flexible schema for scoring rules)
  - For place-based: mapping of place → points per category (e.g., 1st: 10pts, 2nd: 8pts, 3rd: 6pts, etc.)
  - For standards-based: performance tables keyed by category/gender/age; bands → points
  - For both: participation points rule, novelty/bonus points rule, tie-breaking rules

#### HousePointsSummary (Materialized or Computed)
- `id`, `meetId`, `houseId`, `categoryId` (optional; can aggregate across categories)
- `totalPoints`, `rank`, `lastUpdatedAt`
- Computed per heat completion or end-of-meet for efficiency.

#### ChampionSummary
- `id`, `meetId`, `categoryId`, `gender`, `studentId`, `studentName`, `houseId`, `totalPoints`, `eventCount`, `rank`
- Tracks current champion boy/girl per category and optional split by event type (individual vs team).

#### RecordAlert / Record Break Event
- `id`, `meetId`, `eventId`, `studentId`, `oldRecordValue`, `newRecordValue`, `performanceUnit`, `previousRecordHolderId`, `celebrationFlags` (alert loudness, animation type)
- Logged each time a record is broken for post-meet review and ceremony.

#### BillboardSession
- `id`, `meetId`, `sessionName` (e.g., "Morning Session"), `startTime`, `endTime`
- Optional; used to segment results into morning vs afternoon display feeds.

#### CompetitorNumber / Bib Assignment
- `id`, `meetId`, `studentId`, `number`, `generatedAt`
- Optional; for printing competitor numbers/bibs.

---

## 4. High-Level Feature Overview

### 4.1 Core capabilities

- **Multi-organisation support** with isolated data per school.
- **Student and team management** (import from CSV, create houses/teams, age groups/grades, genders).
- **Meet management**:
  - Support for swimming, athletics, cross-country and generic custom event types.
  - Event program builder with support for individual, relay and team events.
  - Multi-attempt events (long jump, shot put) with best/average aggregation.
- **Flexible category system**:
  - Group students by age category (U13, U15, Open) or grade (Grade 7, Grade 8) or both.
  - Enable/disable categories per meet.
  - Separate scoring and records per category.
- **Registration workflows**:
  - Student self-registration from their dashboard.
  - Manual drag-and-drop registration for teachers by class, house, or group.
  - Eligibility constraints (age, gender, house, max events per student).
- **Results entry**:
  - Mobile-friendly live entry screens per event.
  - Central results-entry screen for use in a results tent.
  - Support times, distances, and place-only events.
  - Offline caching with sync on reconnect.
  - Backup paper recording sheets.
- **Flexible scoring engine**:
  - **Place-based scoring** (1st, 2nd, 3rd → configurable points per category and event class).
  - **Standards-based scoring** (performance tables keyed by category/gender; bands → points).
  - **Participation points** for competitors who start/participate.
  - **Novelty and bonus points** per event or manual overrides.
  - Automatic point aggregation per student, house, category.
  - Recalculation on result changes.
- **House/Champion engagement**:
  - Real-time house leaderboards and standings (by category, by event type).
  - Champion tracking per category/gender with optional split (individual vs team events).
  - Automatic champion boy/girl calculation.
  - Multi-level champions (e.g., Grade 7 Boys Champion, U13 Girls Champion, Open Champion).
- **School record tracking**:
  - Define school records per event, category, gender.
  - Automatic comparison and alert when a result breaks a record.
  - Historical record tracking with holder names, dates, categories.
  - Support for "records across time" or "records this season".
- **Live Billboard displays**:
  - In-venue big-screen or digital signage mode with rolling event results.
  - House scores, rankings, and bonus points prominently displayed.
  - Real-time record-break alerts with celebration animations/highlights.
  - Current champion status per category.
  - Configurable refresh rate and layout presets for different display sizes.
  - Support for multiple simultaneous displays (e.g., one per venue area).
- **Publishing and visibility control**:
  - Real-time results pages and leaderboards via unique meet code or public URL.
  - Controllable visibility modes (always-live, delayed, manual-publish, hidden).
  - Public QR codes for spectators to open results on their devices.
  - Optional RSS feeds for external embedding.
- **Reporting and exports**:
  - Full meet reports: all events, places, times/distances, house points, champions, records broken.
  - Per-house, per-class, per-team summaries.
  - Personal results history and PB tracking.
  - Champion and records lists for printing and ceremony support.
  - CSV/Excel exports for archival and external reporting.
- **UX and operational support**:
  - Mobile-optimised field entry, tablet-optimised team admin, desktop orchestration.
  - Keyboard-centric central entry workflows with autocomplete.
  - Responsive across laptop, phone, tablet.
  - Printable backup recording sheets and competitor numbers.
  - Commentator dashboard for MC support.

---

## 5. Core Workflows and User Stories

### 5.1 Organisation setup (School Admin)

**User Stories:**

- As a School Admin, I can create or access my school organisation so that I can manage students, staff, and meets.
- As a School Admin, I can import students from a CSV file (including name, DOB, year level, gender, house) so that I do not have to enter them manually.
- As a School Admin, I can define houses/teams with colours and abbreviations used throughout the app.
- As a School Admin, I can define categories (age groups like "U13" and "U15" or grades like "Grade 7") and enable/disable them per meet.
- As a School Admin, I can create admin/teacher/official accounts and assign them roles within my organisation.
- As a School Admin, I can define school records with event, category, gender and performance (time/distance) so that the system can alert when records are broken.
- As a School Admin, I can define one or more scoring systems (place-based, standards-based, or hybrid) at the organisation level.

**Workflow:**

1. Create organisation record.
2. Configure: school name, logo, colours, timezone.
3. Define houses/teams (e.g., Red House, Blue House, Green House, Yellow House).
4. Define categories (e.g., U11, U13, U15, Open) or (Grade 5, Grade 6, Grade 7).
5. Import students, optionally assign to houses and categories.
6. Create staff users and assign roles.
7. Define school records (manually or import from previous years).
8. Create/select scoring schemes for different meet types.

---

### 5.2 Meet creation and configuration (School Admin / Meet Director)

**User Stories:**

- As a Meet Director, I can create a new meet (e.g., "2026 Inter-House Swimming Carnival") with date, venue, and type so that I can organise events and registrations.
- As a Meet Director, I can build the meet program by selecting events and configuring them (distance, stroke, gender, categories, scoring).
- As a Meet Director, I can configure which categories (age groups/grades) are active for this meet.
- As a Meet Director, I can assign a scoring system to the meet and override for specific events if needed.
- As a Meet Director, I can set registration rules (max events per student, eligibility by category/gender/house).
- As a Meet Director, I can seed events by time, alphabetically or randomly, and export lane assignments.
- As a Meet Director, I can lock registrations before the meet starts.
- As a Meet Director, I can enable the live billboard display and configure its layout and refresh rate.

**Workflow:**

1. Create meet with basic metadata (name, dates, type, venue, participating houses/categories).
2. Choose programme template or start from scratch.
3. Add events, specifying type, distance/stroke, categories, gender, number of attempts, aggregation method.
4. Assign scoring scheme and any event-level overrides.
5. Configure registration rules (max events, eligibility filters).
6. Set registration window (open/close dates).
7. Optionally configure seeding.
8. Publish meet so students and staff see it.
9. Enable public results and billboard display.

---

### 5.3 Student self-registration

**User Stories:**

- As a Student, I can log in and see upcoming meets in which I am eligible to participate.
- As a Student, I can browse events filtered by my category, gender, and house so that I register for the right events.
- As a Student, I can register or withdraw from events while the registration window is open, subject to limits such as "maximum 5 events".
- As a Student, I can see my current registrations per meet, my event times/start positions, and countdown to the meet.

**Workflow:**

1. Student logs in and lands on Student Dashboard.
2. Student selects a meet and views available events (auto-filtered by student's category/gender).
3. Student taps/clicks to register; app validates eligibility and event limits.
4. Registration appears in "My Events" list; student can cancel during the open registration period.
5. Teachers/Admins can override registrations if needed.

---

### 5.4 Teacher manual registration (drag-and-drop)

**User Stories:**

- As a Teacher, I can view my class list and drag students into event slots (lanes, positions) to quickly build the meet programme.
- As a Teacher, I can filter by class, year level, or house when assigning students.
- As a Teacher, I can see lane assignments and potential conflicts (e.g., student in two events at same time).

**Workflow:**

1. Teacher opens Meet Registration view and selects a meet.
2. Teacher chooses mode: by class or by event.
3. In class view, events appear as droppable targets; teacher drags student cards into events.
4. In event view, event heats/lanes are shown; students are dragged in.
5. Conflicts and ineligibilities are flagged.
6. Changes are saved in real time.

---

### 5.5 Pre-meet operations

**User Stories:**

- As a Meet Director, I can generate printable recording sheets for each event in case of connectivity issues.
- As a Meet Director, I can generate and print competitor numbers/bibs for students.
- As a Meet Director, I can lock registrations before the meet starts.
- As a Meet Director, I can share the live results URL and public meet code with staff, students, and parents.

**Workflow:**

1. Director reviews registrations and finalises seeding.
2. Director locks registrations.
3. Director generates and optionally prints backup sheets and competitor numbers.
4. Director enables and shares public results URL and meet code.

---

### 5.6 Live results entry (mobile field devices)

**User Stories:**

- As an Official at an event station, I can quickly open the current event on my phone or tablet and enter results immediately after each heat or attempt.
- As an Official, I can enter either raw performance (time/distance) or placing only.
- As an Official, I can mark special statuses such as DNS, DNF, or DSQ.
- As an Official, I can submit offline and have results sync when connectivity returns.

**Workflow:**

1. Official logs in and selects "Live Results Entry"; views list of events assigned to their area.
2. Official selects event and heat; participant list appears.
3. For each participant, official enters:
   - Time (with preset buttons for common times: 1:00, 1:15, etc.) or distance, or
   - Place (1st, 2nd, 3rd).
4. Optional: mark bonus/novelty flags or participation-only status.
5. Official submits; client-side validation checks for duplicates, missing fields.
6. Server accepts results, runs scoring engine, updates leaderboards and records in real time.
7. If offline, results queue locally; sync automatically on reconnect.

---

### 5.7 Central results entry (results tent)

**User Stories:**

- As a Results Admin, I can enter or verify results centrally using a larger device, with keyboard shortcuts for fast data entry.
- As a Results Admin, I can search and correct results if errors are discovered.
- As a Results Admin, I can view meet progress (events completed, in progress, pending).

**Workflow:**

1. Admin opens Results Dashboard for the meet.
2. Admin filters events by status and opens those pending results.
3. Admin enters results from paper sheets or reviews/confirms field entries.
4. Corrections propagate immediately to scores and leaderboards.

---

### 5.8 Scoring, house points and champion tracking

**User Stories:**

- As a School Admin, I can define how points are awarded: place-based (1st: 10pts, 2nd: 8pts, 3rd: 6pts), standards-based (performance band → points), or hybrid.
- As a School Admin, I can configure participation points (e.g., "any competitor earns 2 house points").
- As a School Admin, I can define special point values for novelty events.
- As a Meet Director, I can see current house standings and champion rankings update live as results are entered.
- As a Teacher/Student, I can see **current champion boy/girl per category** (e.g., "Grade 7 Boys: John Smith – 45 points") displayed prominently.
- As a Teacher/Student, I can see **per-house standings** broken down by category (e.g., "Red House: Grade 7 = 120 pts, U13 = 105 pts").

**Workflow (Scoring Engine):**

1. When results are saved:
   - System computes individual event placing, including ties.
   - Points awarded per competitor based on configured scoring method (place-based, standards-based, or hybrid).
   - Aggregated house/team points by meet, category.
   - Champion rankings updated per category/gender.
2. Leaderboards update:
   - Event results views (per event, heat).
   - House/team points per category.
   - Champion student rankings (top point scorers per category and gender).
   - House point totals (rollup across all categories or per-category view).

---

### 5.9 School record tracking and celebration

**User Stories:**

- As a School Admin, I can define school records for each event, category, and gender.
- As the System, I automatically detect when a result breaks a school record and flag it.
- As a Meet Director, I can see a **real-time record alert feed** showing every new record as it's broken.
- As a Commentator, I can see which records have been broken for live ceremony support.
- As a Student/Parent, I can see a **"Records Broken Today"** section on the live results feed with celebration graphics.
- As a School Admin, I can export a post-meet report of all records broken.

**Workflow:**

1. During meet setup, admin loads or inputs school records (event → best time/distance, holder name, date set).
2. When results are entered:
   - Scoring engine compares each result against the school record for that event/category/gender.
   - If a result beats the record, flag it as `isNewRecord = true`, create a RecordAlert.
   - Send notification to meet director and commentator.
   - Display alert on live billboard with celebration animation (e.g., "🏆 NEW SCHOOL RECORD! 50m Freestyle, U13 Girls: 28.5s by Sarah Johnson").
3. Post-meet, records list updated and exported.

---

### 5.10 Live billboard display

**User Stories:**

- As a Meet Director, I can enable and configure a live carnival billboard for in-venue display.
- As a Meet Director, I can choose display layouts: house standings, event results, champion rankings, records broken.
- As a Meet Director, I can set the auto-refresh rate (e.g., update every 5 seconds) and display duration for each section.
- As Spectators, we can watch the big screen in real time and see:
  - Current house standings (Red: 250pts, Blue: 235pts, Green: 210pts, Yellow: 195pts).
  - Event results as they come in (heat winners, times/distances).
  - Current champion girls/boys per category with their photos and points.
  - Newly broken school records with celebration highlights.
  - Bonus points awarded and running totals.

**Workflow:**

1. Meet Director opens Billboard Configuration page.
2. Director selects layout template (e.g., 4-house standings + rolling event results + champion banner).
3. Director sets refresh rate, colours, animation preferences.
4. Director opens public billboard URL on in-venue display device (TV, projector, tablet).
5. Billboard auto-updates as results flow in; records broken trigger celebration animations.

---

### 5.11 Results publishing and visibility control

**User Stories:**

- As a Meet Director, I can choose visibility: always-live, delayed (show only after event completes), or manual-publish.
- As a Meet Director, I can share a read-only public results URL and meet code with the community.
- As a Parent/Spectator, I can open the public results page and watch standings, records, and champions update in real time.
- As a Parent/Spectator, I can see filters (e.g., "Show only my house" or "Show only my child's events").

**Workflow:**

1. Director configures visibility mode during meet setup.
2. Public results page shows current state consistent with visibility rules.
3. Unique meet code or URL grants access; optional filters by house, category, event.

---

### 5.12 Post-meet operations and ceremonies

**User Stories:**

- As a Meet Director, I can generate a **Champion Report** listing champion boys/girls per category with photos and point totals, formatted for printing or presentation.
- As a Meet Director, I can generate a **Records Broken Report** with each record, old holder, new holder, and category.
- As a Meet Director, I can generate a **House Standings Report** showing final points per house and category.
- As a Meet Director, I can export all data (students, results, points) to CSV/Excel for archiving.

**Workflow:**

1. Director marks meet as completed.
2. System finalises all scores and records.
3. Reporting module generates:
   - Full meet results (all events, times, places, house points).
   - Champion report (boy/girl per category with totals).
   - Records broken report.
   - House standings.
4. Director downloads as PDF or prints for ceremony.
5. Director exports raw data to Excel for archival or SIS import.

---

## 6. Place-Based Scoring System (Deep Dive)

### 6.1 Concept

**Place-based scoring** assigns points to competitors based on their finishing place (1st, 2nd, 3rd, etc.) in an event. Different events, categories, and genders can have different point scales.

### 6.2 Configuration

A place-based scoring scheme is defined by:

**Points Table:**
```json
{
  "scoreType": "place-based",
  "pointsTables": {
    "standard": {
      "1": 10, "2": 8, "3": 6, "4": 5, "5": 4, "6": 3, "7": 2, "8": 1, "9+": 0
    },
    "relay": {
      "1": 15, "2": 12, "3": 9, "4": 6, "5": 3, "6+": 0
    },
    "novelty": {
      "1": 5, "2": 4, "3": 3, "4": 2, "5": 1, "6+": 0
    }
  },
  "participationPoints": 2,  // Any competitor who participates (not DNS/DNF/DSQ) gets 2 bonus points
  "noveltyEventsPointsOverride": {
    "eventId_123": { "1": 8, "2": 6, "3": 4 }  // Custom override for specific novelty event
  },
  "tieHandling": "split-points",  // "split-points" or "all-awarded" or "athlete-order"
  "minPlaceForPoints": 1,
  "maxPlaceForPoints": 12  // Only award points for 1st through 12th place
}
```

### 6.3 Scoring logic

**For each result entered:**

1. **Determine place**: System ranks all results in the event (by time, distance, or explicit place) and assigns places.
2. **Handle ties**:
   - `split-points`: If two athletes tie for 1st, each gets (10 + 8) / 2 = 9 points.
   - `all-awarded`: Both get 10 points (the higher place value).
   - `athlete-order`: Use external tiebreaker (e.g., lane number) to assign distinct places.
3. **Look up points**: Use the appropriate points table (standard, relay, novelty) for the event.
4. **Add participation bonus**: If `participationPoints > 0` and athlete didn't DNS/DNF/DSQ, add bonus.
5. **Apply event overrides**: If specific events have custom point scales, apply those instead.
6. **Assign to house**: Points go to the student's house.
7. **Sum house and category totals**: Aggregate points per house, optionally per category.

### 6.4 UI configuration flow

**School Admin configures place-based scoring:**

1. Open ScoringSchemes page.
2. Create new scheme: "Standard Place-Based" or edit existing.
3. Select type: "Place-Based Scoring".
4. Define points table:
   - Input "1st place = 10 points, 2nd place = 8 points, ..." via form.
   - Optional: create separate tables for relays and novelty events.
5. Set participation points: "Any participant earns 2 bonus house points".
6. Set tie-handling rule: "Split points if tied".
7. Set max place for points: "Only 1st–12th place score".
8. Save scheme.

**Meet Director applies scheme to a meet:**

1. During meet setup, select scoring scheme.
2. Optional: override specific events (e.g., "Long Jump uses relay table points").
3. Confirm and proceed.

### 6.5 Example calculation

**Example: 50m Freestyle, U13 Girls**

Standard points table: 1st=10, 2nd=8, 3rd=6, 4th=5, 5th=4, 6th=3, 7th=2, 8th=1, 9+=0
Participation bonus: 2 points
Tie handling: split-points

Results entered:
- Sarah (Red House): 28.5s → 1st place
- Emily (Blue House): 29.2s → 2nd place
- Jessica (Red House): 29.2s → TIE for 2nd place
- Amy (Green House): 30.1s → 4th place
- (others continue)

Scoring:
- Sarah: 10 (1st) + 2 (participation) = 12 points to Red House
- Emily: 8 (2nd, but split with Jessica) → (8+6)/2 = 7 + 2 (participation) = 9 points to Blue House
- Jessica: 6 (2nd tie) → 7 + 2 (participation) = 9 points to Red House
- Amy: 5 (4th) + 2 (participation) = 7 points to Green House

Red House gains 12 + 9 = 21 points from this event.

---

## 7. Functional Requirements by Module

### 7.1 Organisation and user management

- Multi-tenant organisations with isolated data per school.
- CRUD for organisation records, houses/teams, categories, and scoring schemes.
- CSV import/export for students and staff.
- Role-based access control with per-organisation roles.
- Audit logging for significant actions (result edits, scoring changes).

### 7.2 Meet and event management

- CRUD for meets with attributes: name, description, dates, venue, type, participating houses, registration window, categories.
- Event program builder with event templates by meet type.
- Event attributes: name, discipline, distance, stroke, categories, gender, attempts, aggregation method.
- Flags for individual, relay, and team events.
- Seeding tools with automatic or manual lane/position assignment.

### 7.3 Category management

- Define categories as age groups (U11, U13, U15, Open) or grades (Grade 5, 6, 7) or both.
- Enable/disable categories per meet.
- Assign students to categories (either automatic by age/grade or manual).
- Track champions and standings per category.

### 7.4 Registration module

- Student-facing:
  - List upcoming meets filtered by eligibility (category, gender).
  - Per-meet event catalogue with register/unregister.
  - Validation against max-events and other constraints.
- Teacher-facing:
  - Class and event-based registration views.
  - Drag-and-drop UI for quick bulk registration.
  - Conflict warnings.
- Admin-facing:
  - Overview of registration completeness.
  - Ability to override and lock registrations.

### 7.5 Results entry module

- Mobile-optimised event list and entry forms (times, distances, places).
- Input controls tailored to event type (time presets, distance units, place selection).
- Status flags: DNS, DNF, DSQ, participation-only.
- Local caching for offline support; queued submissions on reconnect.
- Backup paper recording sheets (printable).

### 7.6 Scoring engine

- Configurable scoring schemes (place-based, standards-based, hybrid).
- **Place-based scoring** with configurable points tables, participation points, novelty overrides, and tie-handling.
- Automatic aggregation: per-student, per-house, per-category.
- Recalculation on result changes or manual trigger.
- Real-time leaderboard updates.

### 7.7 House and champion tracking

- Real-time house leaderboards by category, event type, or overall.
- Automatic champion boy/girl calculation per category and gender.
- Multi-level champions (e.g., Grade 7 Girls, U13 Boys, Open).
- Optional split between individual and team events.
- Live champion displays with photos and point totals.

### 7.8 School record tracking

- Define and import school records (event, category, gender, performance, holder name, date).
- Automatic comparison during result entry.
- Alert flag when a result breaks a record.
- Historical record tracking.
- Support for "records across time" or "records this season".

### 7.9 Live billboard displays

- In-venue big-screen or digital signage mode.
- Display presets: house standings, event results, champions, records broken.
- Auto-refresh rate configuration.
- Animation and celebration highlights for record breaks.
- Multi-display support (different displays show different sections).
- Optional music or sound cue on record breaks (configurable).

### 7.10 Live results and publishing

- Public read-only results endpoints per meet.
- Unique meet code and URL short-code for easy sharing.
- Views: event results, house leaderboards, champions, records.
- Visibility controls: live, delayed, manual-publish, hidden.
- Optional RSS/JSON feeds.
- QR codes for public access.

### 7.11 Reporting and exports

- Full meet report: events, results, house points, champions, records.
- Champion report (formatted for printing/ceremony).
- Records broken report.
- House standings report.
- CSV/Excel exports.
- PDF generation for ceremony materials.

### 7.12 Commentator support (optional)

- Real-time standings and record alerts for MC coordination.
- Ceremony script generation with champion names, records, house totals.
- House captain messaging (optional; for on-field announcements).

---

## 8. Information Architecture and Data Model

### 8.1 Core entities (summary)

| Entity | Key Attributes | Purpose |
|--------|----------------|---------|
| **Organisation** | id, name, logoUrl, timezone | School/cluster container |
| **House** | id, organisationId, name, colour, abbreviation | Competing team unit |
| **Category** | id, organisationId, name, type, minAge, maxAge | Age/grade grouping |
| **Student** | id, organisationId, firstName, lastName, DOB, gender, yearLevel, houseId, categoryId | Competitor |
| **User** | id, organisationId, email, name, role, assignedMeetIds | Access control |
| **Meet** | id, organisationId, name, type, dates, venue, registrationWindow, visibilityMode, scoringSchemeId, categoryIds | Event container |
| **Event** | id, meetId, name, discipline, distance, categoryIds, numAttempts, attemptAggregation | Specific race/competition |
| **Heat** | id, eventId, number, scheduledTime, status | Subdivision of event |
| **StartListEntry** | id, heatId, eventId, studentId, lane, seedPerformance | Competitor in heat/position |
| **Registration** | id, meetId, eventId, studentId, source, status | Student event sign-up |
| **Result** | id, eventId, heatId, studentId, rawPerformance, place, status, pointsAwarded, isNewRecord | Outcome and scoring |
| **SchoolRecord** | id, organisationId, meetId, eventId, categoryId, gender, performance, studentName, achievedAt | Historical benchmark |
| **ScoringScheme** | id, organisationId, name, type, configurationJson | Scoring rules |
| **HousePointsSummary** | id, meetId, houseId, categoryId, totalPoints, rank | Aggregate scoreboard |
| **ChampionSummary** | id, meetId, categoryId, gender, studentId, totalPoints | Top performer |
| **RecordAlert** | id, meetId, eventId, studentId, oldValue, newValue, celebrationFlags | Record break event |
| **BillboardSession** | id, meetId, sessionName, startTime, endTime | Display segment |
| **CompetitorNumber** | id, meetId, studentId, number | Bib assignment |

---

## 9. User Interface Screens and Workflows

### 9.1 Key screens by role

#### **School Admin Dashboard**
- Overview: houses, students, upcoming meets, storage usage.
- Quick links to Student Management, Scoring Schemes, Meet Management.
- Define organisation settings (colours, logo, timezone).

#### **Meet Builder (Multi-step Wizard)**
- Step 1: Basic info (name, dates, type, venue, categories enabled).
- Step 2: Event programme (add events, distances, strokes, attempt count, aggregation).
- Step 3: Registration rules (eligibility, max events, registration window).
- Step 4: Scoring (select scheme, any event-level overrides).
- Step 5: Publishing (public code, visibility mode, billboard config).
- Step 6: Review and confirm.

#### **Live Results Dashboard (Meet Director)**
- Top section: house standings (real-time, per category or overall).
- Middle section: current event results, records broken alerts, champion status.
- Bottom section: meet progress (events completed/pending, registration status).
- Right sidebar: live billboard preview.

#### **Field Results Entry (Official, Mobile)**
- Header: event name, heat number, number of competitors.
- Main area: list of competitors with input fields (time, distance, or place + status flags).
- Keyboard-centric input; tab between rows.
- Submit/Save button (queues offline if needed).
- Show/hide completed rows.

#### **Central Results Entry (Results Tent Admin, Laptop/Tablet)**
- Large input area with fields for event, heat, competitor, performance, status.
- Search/filter by event, competitor name, status.
- History of corrections; ability to revert.
- Real-time sync feedback (online/offline status).

#### **Live Billboard Display (In-Venue TV/Projector)**
- Full-screen, auto-updating display.
- Zone 1: House standings (ranked, colour-coded).
- Zone 2: Rolling event results (heat winners, times).
- Zone 3: Champion spotlight (photo, name, points, category).
- Zone 4: "🏆 NEW RECORD!" banner when records break.
- Refresh every 5 seconds (configurable).

#### **Public Results Page (Student / Parent)**
- House standings (main table).
- Event results tabs or filters (by event, category, house).
- Champion rankings (boys/girls per category).
- Records broken section with timestamps.
- Optional filters: "Show only my house", "Show only my category".
- Auto-updates every 10 seconds (WebSocket or polling).

#### **Student Dashboard**
- Upcoming meets in which student is eligible.
- Event registrations (with start times/lanes if known).
- Personal results history.
- Personal bests and records (PB).
- Countdown to meet.

#### **Teacher / Class Management**
- Class list on left, events on right.
- Drag-and-drop registration UI.
- Conflict warnings (same student in two events at same time).
- Status indicators (registered, withdrawn, waitlisted).

#### **Commentator / MC Dashboard**
- Real-time standings and records.
- Alerts for records broken, champion changes.
- Ceremony script (champion names, house totals).
- Timer/countdown to next event.
- Notes field for on-air talking points.

#### **Champion Report (Printable / PDF)**
- Title: Meet name and date.
- Sections per category (U13 Girls, U13 Boys, etc.).
- For each category:
  - Champion girl: name, house, points, top events.
  - Champion boy: name, house, points, top events.
  - Optional: photos.
  - Optional: 2nd and 3rd place.

#### **Records Broken Report (Printable / PDF)**
- Title: Meet name and date.
- Table:
  - Event name | Category | Gender | New Performance | Old Performance | Student Name | Old Holder | House |
  - (sorted by time broken or by event order).

#### **House Standings Report (Printable / PDF)**
- Title: Meet name and date.
- Table per category:
  - House Rank | House Name | Total Points | Category Breakdown.

---

## 10. Non-Functional Requirements

### 10.1 Performance and scalability

- Designed to support medium-sized schools (hundreds to low thousands of students) with many concurrent viewers of live results during carnival days.
- Real-time updates for leaderboards, house standings, and records.
- Server-side pagination and filtering for large result sets.
- Billboard display updates every 5 seconds without strain.

### 10.2 Reliability and offline tolerance

- On-the-day operations continue under intermittent connectivity.
- Client-side caching for results entry with queueing and retries.
- Clear status indicators when offline/online.
- Regular automated backups of meet and result data.

### 10.3 Security and privacy

- Authentication for all admin/teacher/student actions.
- Role-based authorisation checks on all endpoints.
- Public endpoints restricted to read-only, minimally identifiable data (optional surname hiding).
- Transport security via HTTPS.
- Audit logging of all data changes.

### 10.4 Maintainability and extensibility

- Modular architecture separating organisation, meet, registration, results, scoring, publishing.
- Config-driven scoring and event types for future extension.
- API-first design for future native apps or integrations.

### 10.5 Technology considerations (example stack)

- **Backend**: Node.js/Express, Python/FastAPI, or similar with REST/GraphQL API.
- **Frontend**: React/Vue/Angular SPA with responsive design.
- **Real-time**: WebSockets (Socket.IO) or server-sent events for live updates.
- **Database**: PostgreSQL for relational integrity and transactional support.
- **Offline support**: IndexedDB or similar for client-side caching; service workers for app-like UX.

---

## 11. Future Enhancements (Beyond MVP)

- **Interschool progression workflows**: Automatic feed of top students from school meets to regional meets.
- **Advanced analytics**: Judge consistency, scoring distributions, participation trends.
- **Hardware integration**: Timing systems (electronic timers), automatic score uploads.
- **Parent notifications**: SMS/email alerts for record breaks, champion status, final results.
- **Season-long tracking**: Cumulative points across multiple meets throughout the year.
- **Broadcast tooling**: Commentator highlights, instant replay, live GFX overlays.
- **Mobile apps**: Native iOS/Android apps for student registration and results viewing.

---

## 12. Appendix: Example Place-Based Scoring Configuration

### 12.1 Organisation-level scoring scheme

```json
{
  "id": "scheme_001",
  "organisationId": "org_schoolx",
  "name": "Standard Inter-House Scoring",
  "type": "place-based",
  "configurationJson": {
    "scoreType": "place-based",
    "pointsTables": {
      "standard": {
        "1": 10, "2": 8, "3": 6, "4": 5, "5": 4, "6": 3, "7": 2, "8": 1, "9": 0
      },
      "relay": {
        "1": 15, "2": 12, "3": 9, "4": 6, "5": 3, "6": 0
      },
      "novelty": {
        "1": 5, "2": 4, "3": 3, "4": 2, "5": 1, "6": 0
      }
    },
    "participationPoints": 2,
    "tieHandling": "split-points",
    "minPlaceForPoints": 1,
    "maxPlaceForPoints": 8
  }
}
```

### 12.2 Meet-level application

During a meet, this scoring scheme is applied:
- All individual events use the "standard" table.
- All relay events use the "relay" table.
- Novelty events (tug-of-war, dizzy races) use the "novelty" table.
- Any competitor who starts and finishes earns 2 bonus house points.
- If two athletes tie for 1st, each gets (10 + 8) / 2 = 9 points.
- Points awarded only through 8th place (9th and lower get 0).

### 12.3 Post-meet standings example

After all events in "2026 Inter-House Swimming" are completed:

**Overall House Standings (All Categories Combined):**
| Rank | House | Points |
|------|-------|--------|
| 1 | Red | 487 |
| 2 | Blue | 445 |
| 3 | Yellow | 428 |
| 4 | Green | 412 |

**House Standings by Category:**

**U13 Category:**
| Rank | House | Points |
|------|-------|--------|
| 1 | Red | 156 |
| 2 | Blue | 145 |
| 3 | Green | 128 |
| 4 | Yellow | 119 |

**U15 Category:**
| Rank | House | Points |
|------|-------|--------|
| 1 | Blue | 167 |
| 2 | Red | 159 |
| 3 | Yellow | 152 |
| 4 | Green | 141 |

**Champions (All Categories Combined):**
- **Champion Girl (Overall)**: Emma Wilson (Red House) – 62 points
- **Champion Boy (Overall)**: Michael Chen (Blue House) – 58 points

**Champions by Category:**

**U13 Category:**
- **Champion Girl**: Sophie Baker (Red House) – 38 points
- **Champion Boy**: Alex Johnson (Green House) – 35 points

**U15 Category:**
- **Champion Girl**: Lisa Park (Blue House) – 41 points
- **Champion Boy**: Tom Harris (Yellow House) – 39 points

---

## 13. Conclusion

This specification incorporates the core functionality needed for school sports carnivals while strongly emphasising **HousePlay's approach** to house engagement, record celebration, and live billboard displays. The place-based scoring system is fully configurable, supporting diverse carnival types and point structures. The application prioritises real-time visibility—for participants, staff, and spectators—and is designed to be deployed quickly on the day with mobile and offline support.

Phasing and prioritisation will depend on your development capacity and user feedback from early pilots, but the target is a fully functional MVP supporting a complete carnival workflow (registration → results entry → scoring → publishing → ceremony support) within 6–10 weeks of focused development.
