import type { INestApplication } from '@nestjs/common';
import express from 'express';
import {
  AuthService,
  RHINO_CONFIG,
  RHINO_PRISMA_CLIENT,
  applyRhinoRouting,
  createTenantRouteRewrite,
} from '@rhino-dev/rhino-nestjs';
import { prisma } from './rhino.setup';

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

export function configureDeskPilotApp(app: INestApplication): void {
  const expressApp = app.getHttpAdapter().getInstance();
  if (expressApp?.set) {
    expressApp.set('query parser', 'extended');
  }

  app.enableCors({ origin: true, credentials: true });
  app.use(express.json());

  const auth = app.get(AuthService);
  const origLogin = auth.login.bind(auth);
  auth.login = async (email: string, password: string) => {
    try {
      return await origLogin(email, password);
    } catch (err: any) {
      if (err && typeof err === 'object') {
        err.message = 'Invalid email or password';
        if (err.response && typeof err.response === 'object') {
          err.response.message = 'Invalid email or password';
        }
      }
      throw err;
    }
  };

  // Pre-rewrite auth & skipAuth middleware
  app.use((req: any, _res: any, next: any) => {
    const rawPath = String(req.url ?? '').split('?')[0];
    if (
      rawPath === '/api/health' ||
      rawPath.startsWith('/api/health/') ||
      rawPath.startsWith('/api/auth/') ||
      rawPath === '/api/invitations/accept'
    ) {
      req.__skipAuth = true;
    }

    const header = req.headers?.authorization;
    if (typeof header === 'string' && header.startsWith('Bearer ')) {
      try {
        const payload: any = auth.verifyToken(header.slice('Bearer '.length));
        req.user = { id: payload.sub, sub: payload.sub, email: payload.email };
      } catch {
        // Invalid or expired token stays anonymous; JwtAuthGuard rejects downstream.
      }
    }
    next();
  });

  app.use(
    createTenantRouteRewrite({
      prisma: app.get(RHINO_PRISMA_CLIENT),
      config: app.get(RHINO_CONFIG),
      options: {
        apiPrefix: 'api',
        reservedSegments: ['auth', 'invitations', 'nested', 'health'],
        strict: true,
        enforceMembership: true,
      },
    }),
  );

  // Post-rewrite domain lifecycle middleware for tickets and ticket-replies
  app.use(async (req: any, res: any, next: any) => {
    try {
      // Coerce integer and boolean filter parameters in req.query.filter for Prisma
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
            } else if (BOOL_FILTER_KEYS.has(fk) && typeof fv === 'string') {
              if (fv === 'true') req.query.filter[fk] = true;
              else if (fv === 'false') req.query.filter[fk] = false;
            }
          }
        }
      }

      const rawPath = String(req.url ?? '').split('?')[0];
      const userId = Number(req.user?.id ?? req.user?.sub);
      const orgId = req.organization?.id;

      // Auto-populate user_id when creating a ticket with a valid non-empty payload
      if (
        req.method === 'POST' &&
        rawPath === '/api/tickets' &&
        req.body &&
        typeof req.body === 'object' &&
        req.body.subject != null &&
        req.body.user_id == null &&
        !Number.isNaN(userId)
      ) {
        req.body.user_id = userId;
      }

      // Auto-populate resolved_at / closed_at timestamps when agent transitions ticket status (AC-7.3, AC-7.4)
      if (
        req.method === 'PUT' &&
        rawPath.startsWith('/api/tickets/') &&
        req.body &&
        typeof req.body === 'object'
      ) {
        if (req.body.status === 'resolved' && req.body.resolved_at === undefined) {
          req.body.resolved_at = new Date().toISOString();
        }
        if (req.body.status === 'closed' && req.body.closed_at === undefined) {
          req.body.closed_at = new Date().toISOString();
        }
      }

      // Auto-populate user_id on ticket-replies and enforce customer ticket ownership (AC-5.1, AC-5.2, AC-5.3)
      if (
        req.method === 'POST' &&
        rawPath === '/api/ticket-replies' &&
        req.body &&
        typeof req.body === 'object' &&
        req.body.ticket_id != null &&
        !Number.isNaN(userId)
      ) {
        if (req.body.user_id == null) {
          req.body.user_id = userId;
        }

        if (orgId != null) {
          const userRole = await prisma.userRole.findFirst({
            where: { userId, organizationId: orgId },
            include: { role: true },
          });
          if (userRole?.role?.slug === 'customer') {
            const ticket = await prisma.ticket.findFirst({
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
    } catch (err) {
      return next(err);
    }
  });

  applyRhinoRouting(app, { prefix: 'api' });
}
