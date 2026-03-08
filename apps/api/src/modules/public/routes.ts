import type { FastifyInstance } from "fastify";
import { z } from "zod";

function getMeetByCode(app: FastifyInstance, meetCode: string) {
  return app.store.meets.find((item) => item.publicResultsCode === meetCode);
}

function visibleEventIds(app: FastifyInstance, meetId: string, mode: "live" | "delayed" | "manual-publish" | "hidden") {
  const events = app.store.events.filter((event) => event.meetId === meetId);

  if (mode === "hidden") {
    return [];
  }

  if (mode === "live") {
    return events.map((event) => event.id);
  }

  if (mode === "delayed") {
    return events.filter((event) => event.status === "completed").map((event) => event.id);
  }

  return app.store.publishedEventIds[meetId] ?? [];
}

export async function registerPublicRoutes(app: FastifyInstance) {
  app.get("/:meetCode/summary", async (request) => {
    const { meetCode } = z.object({ meetCode: z.string() }).parse(request.params);
    const meet = getMeetByCode(app, meetCode);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }

    if (meet.visibilityMode === "hidden") {
      throw app.httpErrors.forbidden("Results hidden");
    }

    const eventIds = visibleEventIds(app, meet.id, meet.visibilityMode);

    return {
      meet,
      visibleEventCount: eventIds.length,
      houseStandings: app.store.houseSummaries[meet.id] ?? [],
      champions: app.store.championSummaries[meet.id] ?? [],
      recordsBroken: app.store.recordAlerts.filter((item) => item.meetId === meet.id)
    };
  });

  app.get("/:meetCode/events", async (request) => {
    const { meetCode } = z.object({ meetCode: z.string() }).parse(request.params);
    const meet = getMeetByCode(app, meetCode);
    if (!meet) {
      throw app.httpErrors.notFound("Meet not found");
    }

    if (meet.visibilityMode === "hidden") {
      throw app.httpErrors.forbidden("Results hidden");
    }

    const eventIds = new Set(visibleEventIds(app, meet.id, meet.visibilityMode));
    return app.store.results.filter((result) => eventIds.has(result.eventId));
  });
}

