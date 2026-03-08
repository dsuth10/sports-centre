import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { newId } from "@modules/core/id";
import { requireRole } from "@modules/auth/guards";

const createMeetSchema = z.object({
  organisationId: z.string(),
  name: z.string().min(2),
  type: z.enum(["swimming", "athletics", "cross-country", "generic"]),
  startDate: z.string(),
  endDate: z.string(),
  venue: z.string(),
  visibilityMode: z.enum(["live", "delayed", "manual-publish", "hidden"]),
  status: z.enum(["planning", "registration-open", "live", "completed"]),
  scoringSchemeId: z.string(),
  publicResultsCode: z.string().optional(),
  registrationOpenAt: z.string().optional(),
  registrationCloseAt: z.string().optional(),
  maxEventsPerStudent: z.number().int().min(1).optional()
});

const createEventSchema = z.object({
  meetId: z.string(),
  name: z.string().min(2),
  discipline: z.enum(["track", "field", "swim", "run", "novelty", "team"]),
  isRelay: z.boolean().default(false),
  isTeamEvent: z.boolean().default(false),
  numAttempts: z.number().int().min(1).default(1),
  attemptAggregation: z.enum(["best", "average"]).default("best"),
  status: z.enum(["scheduled", "in-progress", "completed"]).default("scheduled"),
  eligibleGenders: z.array(z.enum(["male", "female", "other"])).optional()
});

export async function registerMeetRoutes(app: FastifyInstance) {
  app.get("/meets", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "results_tent_admin", "commentator"]);
    const query = z.object({ organisationId: z.string().optional() }).parse(request.query);
    return query.organisationId
      ? app.store.meets.filter((item) => item.organisationId === query.organisationId)
      : app.store.meets;
  });

  app.post("/meets", async (request, reply) => {
    requireRole(request, ["admin", "meet_director"]);
    const body = createMeetSchema.parse(request.body);
    const meet = { id: newId(), registrationsLocked: false, ...body };
    app.store.meets.push(meet);
    return reply.code(201).send(meet);
  });

  app.patch("/meets/:meetId/status", async (request) => {
    requireRole(request, ["admin", "meet_director"]);
    const params = z.object({ meetId: z.string() }).parse(request.params);
    const body = z.object({ status: z.enum(["planning", "registration-open", "live", "completed"]) }).parse(request.body);
    const meet = app.store.meets.find((item) => item.id === params.meetId);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }
    meet.status = body.status;
    return meet;
  });

  app.post("/meets/:meetId/lock-registrations", async (request) => {
    requireRole(request, ["admin", "meet_director"]);
    const params = z.object({ meetId: z.string() }).parse(request.params);
    const meet = app.store.meets.find((item) => item.id === params.meetId);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }
    meet.registrationsLocked = true;
    return { meetId: meet.id, registrationsLocked: true };
  });

  app.post("/meets/:meetId/publish-event/:eventId", async (request) => {
    requireRole(request, ["admin", "meet_director", "results_tent_admin"]);
    const params = z.object({ meetId: z.string(), eventId: z.string() }).parse(request.params);
    const meet = app.store.meets.find((item) => item.id === params.meetId);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }
    if (meet.visibilityMode !== "manual-publish") {
      throw app.httpErrors.badRequest("Meet visibility mode is not manual-publish");
    }

    const event = app.store.events.find((item) => item.id === params.eventId && item.meetId === params.meetId);
    if (!event) {
      throw app.httpErrors.notFound("Event not found");
    }

    const existing = app.store.publishedEventIds[meet.id] ?? [];
    if (!existing.includes(event.id)) {
      app.store.publishedEventIds[meet.id] = [...existing, event.id];
    }

    return { meetId: meet.id, publishedEventIds: app.store.publishedEventIds[meet.id] };
  });

  app.get("/meets/:meetId/eligibility/:studentId", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "student"]);
    const params = z.object({ meetId: z.string(), studentId: z.string() }).parse(request.params);

    const meet = app.store.meets.find((item) => item.id === params.meetId);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }

    const student = app.store.students.find((item) => item.id === params.studentId);
    if (!student || student.organisationId !== meet.organisationId) {
      throw app.httpErrors.notFound("Student not found for meet organisation");
    }

    const registeredEventIds = new Set(
      app.store.registrations
        .filter((item) => item.meetId === meet.id && item.studentId === student.id && item.status === "registered")
        .map((item) => item.eventId)
    );

    const events = app.store.events.filter((item) => item.meetId === meet.id);
    const eligibleEvents = events.filter((event) => {
      if (event.eligibleGenders && !event.eligibleGenders.includes(student.gender)) {
        return false;
      }
      return true;
    });

    const maxAllowed = meet.maxEventsPerStudent ?? Number.POSITIVE_INFINITY;
    const remaining = Math.max(0, maxAllowed - registeredEventIds.size);

    return {
      meetId: meet.id,
      studentId: student.id,
      currentlyRegistered: registeredEventIds.size,
      maxEventsPerStudent: Number.isFinite(maxAllowed) ? maxAllowed : null,
      remainingSlots: Number.isFinite(maxAllowed) ? remaining : null,
      eligibleEvents: eligibleEvents.map((event) => ({
        eventId: event.id,
        name: event.name,
        alreadyRegistered: registeredEventIds.has(event.id)
      }))
    };
  });

  app.get("/events", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "results_tent_admin", "student", "commentator"]);
    const query = z.object({ meetId: z.string().optional() }).parse(request.query);
    return query.meetId ? app.store.events.filter((item) => item.meetId === query.meetId) : app.store.events;
  });

  app.post("/events", async (request, reply) => {
    requireRole(request, ["admin", "meet_director"]);
    const body = createEventSchema.parse(request.body);
    const event = { id: newId(), ...body };
    app.store.events.push(event);
    return reply.code(201).send(event);
  });
}
