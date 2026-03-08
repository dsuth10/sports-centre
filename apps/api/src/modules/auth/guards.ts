import type { FastifyRequest } from "fastify";
import type { User, UserRole } from "@sports-centre/domain";

function getUserFromHeaders(request: FastifyRequest): { id?: string; role?: UserRole; organisationId?: string } {
  const id = request.headers["x-user-id"];
  const role = request.headers["x-user-role"];
  const organisationId = request.headers["x-organisation-id"];

  return {
    id: typeof id === "string" ? id : undefined,
    role: typeof role === "string" ? (role as UserRole) : undefined,
    organisationId: typeof organisationId === "string" ? organisationId : undefined
  };
}

export function getRequestUser(request: FastifyRequest): User {
  const fromHeader = getUserFromHeaders(request);

  if (fromHeader.id) {
    const user = request.server.store.users.find((candidate) => candidate.id === fromHeader.id && candidate.status === "active");
    if (user) {
      return user;
    }
    throw request.server.httpErrors.unauthorized("Unknown user id");
  }

  if (fromHeader.role && fromHeader.organisationId) {
    return {
      id: "header-user",
      email: "header-user@local",
      name: "Header User",
      role: fromHeader.role,
      organisationId: fromHeader.organisationId,
      status: "active"
    };
  }

  throw request.server.httpErrors.unauthorized(
    "Provide x-user-id header or x-user-role + x-organisation-id headers"
  );
}

export function requireRole(request: FastifyRequest, allowed: UserRole[]): User {
  const user = getRequestUser(request);

  if (user.role === "system_admin") {
    return user;
  }

  if (!allowed.includes(user.role)) {
    throw request.server.httpErrors.forbidden("Insufficient role permissions");
  }

  return user;
}
