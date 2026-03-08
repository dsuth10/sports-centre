import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { newId } from "@modules/core/id";
import { requireRole } from "@modules/auth/guards";

const createOrganisationSchema = z.object({
  name: z.string().min(2),
  timezone: z.string().min(2),
  logoUrl: z.string().url().optional()
});

const createHouseSchema = z.object({
  organisationId: z.string(),
  name: z.string().min(1),
  colour: z.string().min(1),
  abbreviation: z.string().min(1)
});

const createStudentSchema = z.object({
  organisationId: z.string(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  gender: z.enum(["male", "female", "other"]),
  dateOfBirth: z.string(),
  yearLevel: z.number().int().min(1),
  houseId: z.string()
});

const createScoringSchemeSchema = z.object({
  organisationId: z.string(),
  name: z.string().min(2),
  type: z.enum(["place-based", "standards-based", "hybrid"]),
  configurationJson: z.record(z.any())
});

const createSchoolRecordSchema = z.object({
  organisationId: z.string(),
  eventId: z.string(),
  categoryId: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  performanceValue: z.number(),
  performanceUnit: z.enum(["seconds", "milliseconds", "cm", "m"]),
  studentName: z.string().min(2),
  achievedAt: z.string()
});

export async function registerOrganisationRoutes(app: FastifyInstance) {
  app.get("/organisations", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "results_tent_admin"]);
    return app.store.organisations;
  });

  app.post("/organisations", async (request, reply) => {
    requireRole(request, ["admin", "system_admin"]);
    const body = createOrganisationSchema.parse(request.body);
    const organisation = { id: newId(), ...body };
    app.store.organisations.push(organisation);
    return reply.code(201).send(organisation);
  });

  app.get("/houses", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "official", "student", "house_captain"]);
    const query = z.object({ organisationId: z.string().optional() }).parse(request.query);
    return query.organisationId
      ? app.store.houses.filter((item) => item.organisationId === query.organisationId)
      : app.store.houses;
  });

  app.post("/houses", async (request, reply) => {
    requireRole(request, ["admin", "meet_director"]);
    const body = createHouseSchema.parse(request.body);
    const house = { id: newId(), ...body };
    app.store.houses.push(house);
    return reply.code(201).send(house);
  });

  app.get("/students", async (request) => {
    requireRole(request, ["admin", "meet_director", "teacher", "results_tent_admin", "official"]);
    const query = z.object({ organisationId: z.string().optional() }).parse(request.query);
    return query.organisationId
      ? app.store.students.filter((item) => item.organisationId === query.organisationId)
      : app.store.students;
  });

  app.post("/students", async (request, reply) => {
    requireRole(request, ["admin", "meet_director", "teacher"]);
    const body = createStudentSchema.parse(request.body);
    const student = { id: newId(), ...body };
    app.store.students.push(student);
    return reply.code(201).send(student);
  });

  app.get("/scoring-schemes", async (request) => {
    requireRole(request, ["admin", "meet_director"]);
    const query = z.object({ organisationId: z.string().optional() }).parse(request.query);
    return query.organisationId
      ? app.store.scoringSchemes.filter((item) => item.organisationId === query.organisationId)
      : app.store.scoringSchemes;
  });

  app.post("/scoring-schemes", async (request, reply) => {
    requireRole(request, ["admin"]);
    const body = createScoringSchemeSchema.parse(request.body);
    const scheme = { id: newId(), ...body };
    app.store.scoringSchemes.push(scheme);
    return reply.code(201).send(scheme);
  });

  app.get("/school-records", async (request) => {
    requireRole(request, ["admin", "meet_director", "commentator"]);
    const query = z.object({ organisationId: z.string().optional() }).parse(request.query);
    return query.organisationId
      ? app.store.schoolRecords.filter((item) => item.organisationId === query.organisationId)
      : app.store.schoolRecords;
  });

  app.post("/school-records", async (request, reply) => {
    requireRole(request, ["admin", "meet_director"]);
    const body = createSchoolRecordSchema.parse(request.body);
    const record = { id: newId(), ...body };
    app.store.schoolRecords.push(record);
    return reply.code(201).send(record);
  });
}
