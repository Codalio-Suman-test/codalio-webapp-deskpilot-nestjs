"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAgentContext = requireAgentContext;
exports.requireAdminContext = requireAdminContext;
exports.parseTicketId = parseTicketId;
const common_1 = require("@nestjs/common");
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
const AGENT_ROLES = new Set(['agent', 'admin']);
function requireAgentContext(req, permission) {
    const context = requireTenantContext(req);
    const role = (0, rhino_nestjs_1.resolveUserRoleSlug)(context.user, context.organization?.id);
    if (!role || !AGENT_ROLES.has(role)) {
        throw new common_1.ForbiddenException({
            code: 'FORBIDDEN',
            message: 'AI triage is restricted to support agents and administrators',
        });
    }
    if (!(0, rhino_nestjs_1.userHasPermission)(context.user, permission, context.organization)) {
        throw new common_1.ForbiddenException({
            code: 'FORBIDDEN',
            message: `Missing permission: ${permission}`,
        });
    }
    return context;
}
function requireAdminContext(req) {
    const context = requireTenantContext(req);
    const role = (0, rhino_nestjs_1.resolveUserRoleSlug)(context.user, context.organization?.id);
    if (role !== 'admin') {
        throw new common_1.ForbiddenException({
            code: 'FORBIDDEN',
            message: 'AI diagnostics are restricted to administrators',
        });
    }
    return context;
}
function parseTicketId(raw) {
    const value = String(raw ?? '').trim();
    if (!/^\d+$/.test(value)) {
        throw new common_1.NotFoundException({
            code: 'NOT_FOUND',
            message: 'Ticket not found',
        });
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new common_1.NotFoundException({
            code: 'NOT_FOUND',
            message: 'Ticket not found',
        });
    }
    return parsed;
}
function requireTenantContext(req) {
    const user = req?.user;
    const organization = req?.organization;
    if (!user) {
        throw new common_1.UnauthorizedException({
            code: 'UNAUTHENTICATED',
            message: 'Authentication is required',
        });
    }
    if (!organization || organization.id == null) {
        throw new common_1.ForbiddenException({
            code: 'TENANT_CONTEXT_REQUIRED',
            message: 'An organization context is required',
        });
    }
    return { user, organization, routeGroup: req?.__routeGroup ?? null };
}
//# sourceMappingURL=ai-request-context.js.map