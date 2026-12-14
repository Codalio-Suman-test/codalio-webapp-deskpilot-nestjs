"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.configureDeskPilotApp = configureDeskPilotApp;
const express_1 = __importDefault(require("express"));
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
const rhino_setup_1 = require("./rhino.setup");
const INT_FILTER_KEYS = new Set([
    'id',
    'ticket_id',
    'category_id',
    'agent_id',
    'user_id',
    'userId',
    'roleId',
    'attempts',
    'organizationId',
]);
const BOOL_FILTER_KEYS = new Set([
    'is_active',
    'is_internal_note',
    'approved',
    'profile_completed',
]);
function configureDeskPilotApp(app) {
    const expressApp = app.getHttpAdapter().getInstance();
    if (expressApp?.set) {
        expressApp.set('query parser', 'extended');
    }
    app.enableCors({ origin: true, credentials: true });
    app.use(express_1.default.json());
    const auth = app.get(rhino_nestjs_1.AuthService);
    const origLogin = auth.login.bind(auth);
    auth.login = async (email, password) => {
        try {
            return await origLogin(email, password);
        }
        catch (err) {
            if (err && typeof err === 'object') {
                err.message = 'Invalid email or password';
                if (err.response && typeof err.response === 'object') {
                    err.response.message = 'Invalid email or password';
                }
            }
            throw err;
        }
    };
    app.use((req, _res, next) => {
        const rawPath = String(req.url ?? '').split('?')[0];
        if (rawPath === '/api/health' ||
            rawPath.startsWith('/api/health/') ||
            rawPath.startsWith('/api/auth/') ||
            rawPath === '/api/invitations/accept') {
            req.__skipAuth = true;
        }
        const header = req.headers?.authorization;
        if (typeof header === 'string' && header.startsWith('Bearer ')) {
            try {
                const payload = auth.verifyToken(header.slice('Bearer '.length));
                req.user = { id: payload.sub, sub: payload.sub, email: payload.email };
            }
            catch {
            }
        }
        next();
    });
    app.use((0, rhino_nestjs_1.createTenantRouteRewrite)({
        prisma: app.get(rhino_nestjs_1.RHINO_PRISMA_CLIENT),
        config: app.get(rhino_nestjs_1.RHINO_CONFIG),
        options: {
            apiPrefix: 'api',
            reservedSegments: ['auth', 'invitations', 'nested', 'health'],
            strict: true,
            enforceMembership: true,
        },
    }));
    app.use(async (req, res, next) => {
        try {
            if (req.query && typeof req.query === 'object') {
                for (const [qk, qv] of Object.entries(req.query)) {
                    const m = qk.match(/^filter\[([^\]]+)\]$/);
                    if (m) {
                        if (!req.query.filter || typeof req.query.filter !== 'object') {
                            req.query.filter = {};
                        }
                        req.query.filter[m[1]] = qv;
                    }
                }
                if (req.query.filter && typeof req.query.filter === 'object') {
                    for (const [fk, fv] of Object.entries(req.query.filter)) {
                        if (INT_FILTER_KEYS.has(fk) && typeof fv === 'string' && /^\d+$/.test(fv)) {
                            req.query.filter[fk] = Number(fv);
                        }
                        else if (BOOL_FILTER_KEYS.has(fk) && typeof fv === 'string') {
                            if (fv === 'true')
                                req.query.filter[fk] = true;
                            else if (fv === 'false')
                                req.query.filter[fk] = false;
                        }
                    }
                }
            }
            const rawPath = String(req.url ?? '').split('?')[0];
            const userId = Number(req.user?.id ?? req.user?.sub);
            const orgId = req.organization?.id;
            if (req.method === 'POST' &&
                rawPath === '/api/tickets' &&
                req.body &&
                typeof req.body === 'object' &&
                req.body.subject != null &&
                req.body.user_id == null &&
                !Number.isNaN(userId)) {
                req.body.user_id = userId;
            }
            if (req.method === 'PUT' &&
                rawPath.startsWith('/api/tickets/') &&
                req.body &&
                typeof req.body === 'object') {
                if (req.body.status === 'resolved' && req.body.resolved_at === undefined) {
                    req.body.resolved_at = new Date().toISOString();
                }
                if (req.body.status === 'closed' && req.body.closed_at === undefined) {
                    req.body.closed_at = new Date().toISOString();
                }
            }
            if (req.method === 'POST' &&
                rawPath === '/api/ticket-replies' &&
                req.body &&
                typeof req.body === 'object' &&
                req.body.ticket_id != null &&
                !Number.isNaN(userId)) {
                if (req.body.user_id == null) {
                    req.body.user_id = userId;
                }
                if (orgId != null) {
                    const userRole = await rhino_setup_1.prisma.userRole.findFirst({
                        where: { userId, organizationId: orgId },
                        include: { role: true },
                    });
                    if (userRole?.role?.slug === 'customer') {
                        const ticket = await rhino_setup_1.prisma.ticket.findFirst({
                            where: {
                                id: Number(req.body.ticket_id),
                                organizationId: orgId,
                            },
                        });
                        if (ticket && ticket.user_id != null && ticket.user_id !== userId) {
                            return res.status(403).json({
                                code: 'FORBIDDEN',
                                message: 'Customers can only post replies on their own tickets',
                            });
                        }
                    }
                }
            }
            return next();
        }
        catch (err) {
            return next(err);
        }
    });
    (0, rhino_nestjs_1.applyRhinoRouting)(app, { prefix: 'api' });
}
//# sourceMappingURL=bootstrap.js.map