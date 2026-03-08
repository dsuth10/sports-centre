import type { FastifyInstance } from "fastify";
import type { Event, Meet, Student } from "@sports-centre/domain";
import { z } from "zod";
import { newId } from "@modules/core/id";
import { requireRole } from "@modules/auth/guards";

const registrationSchema = z.object({
  meetId: z.string(),
  eventId: z.string(),
  studentId: z.string(),
  source: z.enum(["student-self", "teacher-manual", "admin-import"]),
  status: z.enum(["registered", "withdrawn", "waitlisted", "reserve"]),
  registeredByUserId: z.string().optional()
});

const bulkRegistrationSchema = z.object({
  rows: z.array(registrationSchema)
});

function validateRegistrationWindow(app: FastifyInstance, meet: Meet): void {
  if (meet.registrationsLocked) {
    throw app.httpErrors.badRequest("Registrations are locked for this meet");
  }

  const now = Date.now();
  if (meet.registrationOpenAt && Date.parse(meet.registrationOpenAt) > now) {
    throw app.httpErrors.badRequest("Registration window is not open yet");
  }

  if (meet.registrationCloseAt && Date.parse(meet.registrationCloseAt) < now) {
    throw app.httpErrors.badRequest("Registration window is closed");
  }
}

function validateEligibility(app: FastifyInstance, meet: Meet, event: Event, student: Student): void {
  if (student.organisationId !== meet.organisationId) {
    throw app.httpErrors.badRequest("Student does not belong to meet organisation");
  }

  if (event.eligibleGenders && !event.eligibleGenders.includes(student.gender)) {
    throw app.httpErrors.badRequest("Student is not eligible for this event gender filter");
  }

  if (meet.maxEventsPerStudent) {
    const currentRegistered = app.store.registrations.filter(
      (item) => item.meetId === meet.id && item.studentId === student.id && item.status === "registered"
    ).length;
    if (currentRegistered >= meet.maxEventsPerStudent) {
      throw app.httpErrors.badRequest("Student has reached max events limit");
    }
  }
}

function resolveEntities(app: FastifyInstance, row: z.infer<typeof registrationSchema>) {
  const meet = app.store.meets.find((item) => item.id === row.meetId);
  if (!meet) {
    throw app.httpErrors.notFound("Meet not found");
  }

  const event = app.store.events.find((item) => item.id === row.eventId && item.meetId === row.meetId);
  if (!event) {
    throw app.httpErrors.notFound("Event not found for meet");
  }

  const student = app.store.students.find((item) => item.id === row.studentId);
  if (!student) {
    throw app.httpErrors.notFound("Student not found");
  }

  return { meet, event, student };
}

export async function registerRegistrationRoutes(app: FastifyInstance) {
  app.get("/registrations", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "results_tent_admin", "student"]);
    const query = z
      .object({
        meetId: z.string().optional(),
        eventId: z.string().optional(),
        studentId: z.string().optional()
      })
      .parse(request.query);

    return app.store.registrations.filter((item) => {
      if (query.meetId && item.meetId !== query.meetId) return false;
      if (query.eventId && item.eventId !== query.eventId) return false;
      if (query.studentId && item.studentId !== query.studentId) return false;
      return true;
    });
  });

  app.post("/registrations", async (request, reply) => {
    requireRole(request, ["admin", "meet_director", "teacher", "student", "results_tent_admin"]);
    const body = registrationSchema.parse(request.body);

    const { meet, event, student } = resolveEntities(app, body);

    if (body.status === "registered") {
      validateRegistrationWindow(app, meet);
      validateEligibility(app, meet, event, student);
    }

    const registration = { id: newId(), ...body, registeredAt: new Date().toISOString() };
    app.store.registrations.push(registration);
    return reply.code(201).send(registration);
  });

  app.post("/registrations/bulk", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "results_tent_admin"]);
    const body = bulkRegistrationSchema.parse(request.body);
    const added = body.rows.map((row) => {
      const { meet, event, student } = resolveEntities(app, row);

      if (row.status === "registered") {
        validateRegistrationWindow(app, meet);
        validateEligibility(app, meet, event, student);
      }

      const registration = { id: newId(), ...row, registeredAt: new Date().toISOString() };
      app.store.registrations.push(registration);
      return registration;
    });

    return { added: added.length, rows: added };
  });
}
