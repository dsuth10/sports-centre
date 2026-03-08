import type { AppStore } from "@modules/core/store";

declare module "fastify" {
  interface FastifyInstance {
    store: AppStore;
  }
}
