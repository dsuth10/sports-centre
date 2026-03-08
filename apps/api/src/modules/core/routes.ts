import type { FastifyInstance } from "fastify";
import { newId } from "./id";
import { getRequestUser } from "@modules/auth/guards";

export async function registerCoreRoutes(app: FastifyInstance) {
  app.get("/health", async () => ({ status: "ok", service: "sports-centre-api" }));

  app.get("/auth-context", async (request) => {
    const user = getRequestUser(request);
    return { user };
  });

  app.post("/seed/demo", async () => {
    if (app.store.organisations.length > 0) {
      return { seeded: false, message: "Store already contains data" };
    }

    const organisationId = newId();
    const redHouseId = newId();
    const blueHouseId = newId();
    const schemeId = newId();
    const meetId = newId();
    const freestyleId = newId();

    app.store.organisations.push({ id: organisationId, name: "Springfield State School", timezone: "Australia/Brisbane" });

    app.store.users.push(
      {
        id: newId(),
        organisationId,
        email: "admin@sports.local",
        name: "School Admin",
        role: "admin",
        status: "active"
      },
      {
        id: newId(),
        organisationId,
        email: "director@sports.local",
        name: "Meet Director",
        role: "meet_director",
        status: "active"
      },
      {
        id: newId(),
        organisationId,
        email: "teacher@sports.local",
        name: "Teacher",
        role: "teacher",
        status: "active"
      },
      {
        id: newId(),
        organisationId,
        email: "official@sports.local",
        name: "Official",
        role: "official",
        status: "active"
      }
    );

    app.store.houses.push(
      { id: redHouseId, organisationId, name: "Red", colour: "#db3f2f", abbreviation: "RED" },
      { id: blueHouseId, organisationId, name: "Blue", colour: "#2374e1", abbreviation: "BLU" }
    );
    app.store.students.push(
      {
        id: newId(),
        organisationId,
        firstName: "Sarah",
        lastName: "Johnson",
        gender: "female",
        dateOfBirth: "2013-01-02",
        yearLevel: 7,
        houseId: redHouseId
      },
      {
        id: newId(),
        organisationId,
        firstName: "Emily",
        lastName: "Baker",
        gender: "female",
        dateOfBirth: "2013-03-10",
        yearLevel: 7,
        houseId: blueHouseId
      }
    );

    app.store.scoringSchemes.push({
      id: schemeId,
      organisationId,
      name: "Standard Place Based",
      type: "place-based",
      configurationJson: {
        scoreType: "place-based",
        pointsTables: {
          standard: { "1": 10, "2": 8, "3": 6, "4": 5, "5": 4, "6": 3, "7": 2, "8": 1, "9+": 0 }
        },
        participationPoints: 2,
        tieHandling: "split-points",
        minPlaceForPoints: 1,
        maxPlaceForPoints: 8
      }
    });

    app.store.meets.push({
      id: meetId,
      organisationId,
      name: "2026 Inter-House Swimming Carnival",
      type: "swimming",
      startDate: "2026-03-20",
      endDate: "2026-03-20",
      venue: "Main Aquatic Centre",
      visibilityMode: "live",
      status: "live",
      scoringSchemeId: schemeId,
      publicResultsCode: "SPRING26",
      registrationOpenAt: "2026-03-01T00:00:00.000Z",
      registrationCloseAt: "2026-03-18T00:00:00.000Z",
      maxEventsPerStudent: 5,
      registrationsLocked: false
    });

    app.store.events.push({
      id: freestyleId,
      meetId,
      name: "50m Freestyle",
      discipline: "swim",
      isRelay: false,
      isTeamEvent: false,
      numAttempts: 1,
      attemptAggregation: "best",
      status: "in-progress",
      eligibleGenders: ["female"]
    });

    app.store.schoolRecords.push({
      id: newId(),
      organisationId,
      eventId: freestyleId,
      performanceValue: 29.1,
      performanceUnit: "seconds",
      studentName: "Historic Holder",
      achievedAt: "2024-02-01"
    });

    return {
      seeded: true,
      organisationId,
      meetId,
      eventId: freestyleId,
      studentIds: app.store.students.map((item) => item.id),
      users: app.store.users
    };
  });
}
