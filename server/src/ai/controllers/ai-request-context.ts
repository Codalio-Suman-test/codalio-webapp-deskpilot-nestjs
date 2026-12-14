import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  resolveUserRoleSlug,
  userHasPermission,
  type ResourceContext,
} from '@rhino-dev/rhino-nestjs';

const AGENT_ROLES = new Set(['agent', 'admin']);

/**
 * Builds the tenant resource context for an AI endpoint from the authenticated
 * request (JWT guard sets `req.user`, the tenant route rewrite sets
 * `req.organization`) and enforces the agent/admin role gate plus the resource
 * permission.
 */
export function requireAgentContext(
  req: any,
  permission: string,
): ResourceContext {
  const context = requireTenantContext(req);
  const role = resolveUserRoleSlug(context.user, context.organization?.id);
  if (!role || !AGENT_ROLES.has(role)) {
    throw new ForbiddenException({
      code: 'FORBIDDEN',
      message: 'AI triage is restricted to support agents and administrators',
    });
  }
  if (!userHasPermission(context.user, permission, context.organization)) {
    throw new ForbiddenException({
      code: 'FORBIDDEN',
      message: `Missing permission: ${permission}`,
    });
  }
  return context;
}

/** Admin-only gate for AI operational diagnostics. */
export function requireAdminContext(req: any): ResourceContext {
  const context = requireTenantContext(req);
  const role = resolveUserRoleSlug(context.user, context.organization?.id);
  if (role !== 'admin') {
    throw new ForbiddenException({
      code: 'FORBIDDEN',
      message: 'AI diagnostics are restricted to administrators',
    });
  }
  return context;
}

export function parseTicketId(raw: string | undefined): number {
  const value = String(raw ?? '').trim();
  if (!/^\d+$/.test(value)) {
    throw new NotFoundException({
      code: 'NOT_FOUND',
      message: 'Ticket not found',
    });
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new NotFoundException({
      code: 'NOT_FOUND',
      message: 'Ticket not found',
    });
  }
  return parsed;
}

function requireTenantContext(req: any): ResourceContext {
  const user = req?.user;
  const organization = req?.organization;
  if (!user) {
    throw new UnauthorizedException({
      code: 'UNAUTHENTICATED',
      message: 'Authentication is required',
    });
  }
  if (!organization || organization.id == null) {
    throw new ForbiddenException({
      code: 'TENANT_CONTEXT_REQUIRED',
      message: 'An organization context is required',
    });
  }
  return { user, organization, routeGroup: req?.__routeGroup ?? null };
}
