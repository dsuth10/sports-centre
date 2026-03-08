import type { FastifyInstance } from "fastify";
import type { PlaceBasedConfig, ResultInput, ResultRecord } from "@sports-centre/domain";
import { z } from "zod";
import { scorePlaceBasedEvent } from "@sports-centre/scoring";
import { newId } from "@modules/core/id";
import { requireRole } from "@modules/auth/guards";
import { computeChampionSummaries, computeHouseSummaries } from "./summaries";

const bulkResultSchema = z.object({
  meetId: z.string(),
  eventId: z.string(),
  rows: z.array(
    z.object({
      studentId: z.string(),
      rawPerformance: z.string().optional(),
      performanceValue: z.number().optional(),
      performanceUnit: z.enum(["seconds", "milliseconds", "cm", "m", "place"]).optional(),
      explicitPlace: z.number().int().optional(),
      status: z.enum(["DNS", "DNF", "DSQ", "OK", "participation-only"])
    })
  )
});

export async function registerResultRoutes(app: FastifyInstance) {
  app.post("/results/bulk-upsert", async (request) => {
    requireRole(request, ["admin", "meet_director", "official", "results_tent_admin", "teacher"]);
    const body = bulkResultSchema.parse(request.body);

    const meet = app.store.meets.find((item) => item.id === body.meetId);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }

    const event = app.store.events.find((item) => item.id === body.eventId && item.meetId === body.meetId);
    if (!event) {
      throw app.httpErrors.notFound("Event not found for meet");
    }

    const scheme = app.store.scoringSchemes.find((item) => item.id === meet.scoringSchemeId);
    if (!scheme || scheme.type !== "place-based") {
      throw app.httpErrors.badRequest("Only place-based scheme is supported by current API implementation");
    }

    const scoringConfig = scheme.configurationJson as PlaceBasedConfig;
    const scoreInputs: ResultInput[] = body.rows.map((row) => ({
      studentId: row.studentId,
      rawPerformance: row.rawPerformance,
      performanceValue: row.performanceValue,
      performanceUnit: row.performanceUnit,
      explicitPlace: row.explicitPlace,
      status: row.status
    }));

    const isNovelty = event.discipline === "novelty";
    const eventKind = event.isRelay ? "relay" : isNovelty ? "novelty" : "standard";
    const scoreRows = scorePlaceBasedEvent(scoreInputs, scoringConfig, eventKind, event.id);

    const students = app.store.students;
    const now = new Date().toISOString();
    const existingForEvent = app.store.results.filter((item) => item.eventId === event.id);
    const survivorIds = new Set<string>();

    for (const row of body.rows) {
      const scored = scoreRows.find((item) => item.studentId === row.studentId);
      if (!scored) continue;

      const student = students.find((item) => item.id === row.studentId);
      if (!student) {
        throw app.httpErrors.badRequest(`Unknown student ${row.studentId}`);
      }

      const existing = existingForEvent.find((item) => item.studentId === row.studentId);
      const base: ResultRecord = {
        id: existing?.id ?? newId(),
        meetId: meet.id,
        eventId: event.id,
        studentId: row.studentId,
        houseId: student.houseId,
        rawPerformance: row.rawPerformance,
        performanceValue: row.performanceValue,
        performanceUnit: row.performanceUnit,
        explicitPlace: row.explicitPlace,
        status: row.status,
        place: Number.isFinite(scored.place) ? scored.place : 0,
        pointsAwarded: scored.totalPoints,
        isNewRecord: false,
        enteredAt: now
      };

      const schoolRecord = app.store.schoolRecords
        .filter((item) => item.eventId === event.id && item.performanceUnit === (row.performanceUnit ?? "seconds"))
        .sort((a, b) => a.performanceValue - b.performanceValue)[0];

      if (schoolRecord && typeof row.performanceValue === "number" && row.performanceValue < schoolRecord.performanceValue) {
        base.isNewRecord = true;
        app.store.recordAlerts.push({
          id: newId(),
          meetId: meet.id,
          eventId: event.id,
          studentId: row.studentId,
          oldRecordValue: schoolRecord.performanceValue,
          newRecordValue: row.performanceValue,
          performanceUnit: schoolRecord.performanceUnit,
          createdAt: now
        });
        schoolRecord.performanceValue = row.performanceValue;
        schoolRecord.studentName = `${student.firstName} ${student.lastName}`;
        schoolRecord.achievedAt = now;
      }

      survivorIds.add(base.id);

      const index = app.store.results.findIndex((item) => item.id === base.id);
      if (index >= 0) {
        app.store.results[index] = base;
      } else {
        app.store.results.push(base);
      }
    }

    app.store.results = app.store.results.filter((item) => item.eventId !== event.id || survivorIds.has(item.id));

    const houseLookup = new Map(app.store.houses.map((house) => [house.id, house.name]));
    const meetResults = app.store.results.filter((item) => item.meetId === meet.id);

    app.store.houseSummaries[meet.id] = computeHouseSummaries(meetResults, students, houseLookup);
    app.store.championSummaries[meet.id] = computeChampionSummaries(meetResults, students);

    return {
      eventId: event.id,
      ingested: body.rows.length,
      houseSummaries: app.store.houseSummaries[meet.id],
      champions: (app.store.championSummaries[meet.id] ?? []).slice(0, 10),
      recordAlerts: app.store.recordAlerts.filter((item) => item.meetId === meet.id)
    };
  });

  app.get("/leaderboards/house/:meetId", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "results_tent_admin", "student", "commentator", "house_captain"]);
    const params = z.object({ meetId: z.string() }).parse(request.params);
    return app.store.houseSummaries[params.meetId] ?? [];
  });

  app.get("/leaderboards/champions/:meetId", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "results_tent_admin", "student", "commentator", "house_captain"]);
    const params = z.object({ meetId: z.string() }).parse(request.params);
    return app.store.championSummaries[params.meetId] ?? [];
  });

  app.get("/alerts/records/:meetId", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "results_tent_admin", "student", "commentator", "house_captain"]);
    const params = z.object({ meetId: z.string() }).parse(request.params);
    return app.store.recordAlerts.filter((item) => item.meetId === params.meetId);
  });
}
