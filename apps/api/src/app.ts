import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import { registerCoreRoutes } from "@modules/core/routes";
import { registerOrganisationRoutes } from "@modules/organisation/routes";
import { registerMeetRoutes } from "@modules/meet/routes";
import { registerRegistrationRoutes } from "@modules/registration/routes";
import { registerResultRoutes } from "@modules/results/routes";
import { registerPublicRoutes } from "@modules/public/routes";
import { createStore } from "@modules/core/store";

export function createApp() {
  const app = Fastify({ logger: true });
  const store = createStore();

  app.decorate("store", store);

  app.register(cors, { origin: true });
  app.register(sensible);

  app.register(registerCoreRoutes, { prefix: "/api/v1" });
  app.register(registerOrganisationRoutes, { prefix: "/api/v1" });
  app.register(registerMeetRoutes, { prefix: "/api/v1" });
  app.register(registerRegistrationRoutes, { prefix: "/api/v1" });
  app.register(registerResultRoutes, { prefix: "/api/v1" });
  app.register(registerPublicRoutes, { prefix: "/api/v1/public" });

  return app;
}
