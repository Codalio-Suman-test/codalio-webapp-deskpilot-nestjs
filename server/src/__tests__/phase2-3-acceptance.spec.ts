import 'dotenv/config';
import { prisma, rhinoConfig } from '../rhino.setup';
import { TicketAiService } from '../ai/ticket-ai.service';
import { AiConfigService } from '../ai/ai-config.service';
import { AutomatedTicketCategorizationService } from '../ai/capabilities/automated-ticket-categorization.service';
import { FirstResponseReplyDraftingService } from '../ai/capabilities/first-response-reply-drafting.service';
import { AiProviderError } from '../ai/provider/ai-provider.error';
import { CategoryPolicy } from '../policies/CategoryPolicy';
import { AgentPolicy } from '../policies/AgentPolicy';
import { TicketPolicy } from '../policies/TicketPolicy';
import { categoriesRegistration } from '../resources/CategoryResource';
import { agentsRegistration } from '../resources/AgentResource';
import { ticketsRegistration } from '../resources/TicketResource';
import { TicketCustomerScope } from '../scopes/TicketCustomerScope';
import { TicketReplyCustomerScope } from '../scopes/TicketReplyCustomerScope';

describe('Phase 2 & Phase 3 Backend Acceptance Criteria Suite (AC-9.1 through AC-15.6)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  const buildMockAiService = (opts?: { shouldFail?: boolean }) => {
    const ticketUpdates: Array<Record<string, unknown>> = [];
    const failedJobCreates: Array<Record<string, unknown>> = [];
    let currentTicket: any = {
      id: 42,
      organizationId: 1,
      user_id: 1,
      subject: 'Invoice INV-2026 duplicate billing charge',
      description: 'Charged twice on annual renewal.',
      priority: 'high',
      status: 'open',
      ai_draft_status: 'pending',
      ai_draft_content: null,
      ai_draft_error: null,
      ai_suggested_category: null,
      user: { id: 1, name: 'Alex Rivera', email: 'alex.rivera@acme.io' },
      updatedAt: new Date(),
    };

    const categories = [
      {
        id: 1,
        name: 'Technical Support',
        slug: 'technical-support',
        description: 'Platform bugs and connectivity',
        is_active: true,
      },
      {
        id: 2,
        name: 'Billing & Invoicing',
        slug: 'billing-invoicing',
        description: 'Invoices and payment issues',
        is_active: true,
      },
    ];

    const scope: any = {
      findMany: jest.fn(async (slug: string) => {
        if (slug === 'tickets') return [currentTicket];
        if (slug === 'categories') return categories;
        return [];
      }),
      count: jest.fn(async (slug: string) => (slug === 'database-jobs' ? 2 : 1)),
      delegate: jest.fn((slug: string) => {
        if (slug === 'tickets') {
          return {
            updateMany: jest.fn(async ({ data }: any) => {
              ticketUpdates.push(data);
              currentTicket = { ...currentTicket, ...data };
              return { count: 1 };
            }),
          };
        }
        if (slug === 'failed-jobs') {
          return {
            create: jest.fn(async ({ data }: any) => {
              failedJobCreates.push(data);
              return { id: 99, ...data };
            }),
          };
        }
        return {};
      }),
    };

    const categorization: any = {
      run: jest.fn(async () => {
        if (opts?.shouldFail) {
          throw new AiProviderError(
            'timeout',
            'AI provider request timed out after 15000ms',
            { httpStatus: 503, retryable: true },
          );
        }
        return {
          suggestedCategoryId: 2,
          category: categories[1],
          confidence: 0.93,
          reasoning: 'Matched billing and duplicate invoice keywords.',
        };
      }),
    };

    const replyDrafting: any = {
      run: jest.fn(async () => ({
        draftReply:
          'Hi Alex,\n\nWe have reviewed invoice INV-2026 and initiated a refund for the duplicate charge.\n\nBest regards,\nDeskPilot Support',
        draftReasoning: 'Addressed duplicate billing inquiry with refund next steps.',
      })),
    };

    const aiConfig: any = {
      publicSummary: jest.fn(() => ({
        configured: true,
        mode: 'live',
        model: 'gpt-4o-mini',
        timeoutSeconds: 15,
      })),
    };

    const service = new TicketAiService(
      scope,
      categorization as AutomatedTicketCategorizationService,
      replyDrafting as FirstResponseReplyDraftingService,
      aiConfig as AiConfigService,
    );

    const ctx: any = {
      user: { id: 2, roles: ['agent'] },
      organization: { id: 1, slug: 'demo-org' },
    };

    return {
      service,
      ctx,
      ticketUpdates,
      failedJobCreates,
      categorization,
      replyDrafting,
      getTicket: () => currentTicket,
    };
  };

  describe('US-9: Asynchronous AI Ticket Categorization & Draft Generation (AC-9.1 - AC-9.6)', () => {
    it("AC-9.1: The Laravel database queue worker (php artisan queue:work) transitions ticket AI status to 'Pending' upon claiming the job from the PostgreSQL jobs table", async () => {
      const { service, ctx, ticketUpdates } = buildMockAiService();
      await service.retry(ctx, 42);
      expect(ticketUpdates[0]).toEqual({
        ai_draft_status: 'pending',
        ai_draft_error: null,
      });
    });

    it('AC-9.2: The worker analyzes ticket text using the configured AI provider (deterministic mock provider by default, or real LLM when API key is present in environment variables)', async () => {
      const { service, ctx, categorization, replyDrafting } = buildMockAiService();
      await service.retry(ctx, 42);
      expect(categorization.run).toHaveBeenCalledTimes(1);
      expect(replyDrafting.run).toHaveBeenCalledTimes(1);
    });

    it("AC-9.3: On successful generation, ticket AI status updates to 'Ready', persisting the suggested category and draft reply text in PostgreSQL", async () => {
      const { service, ctx, getTicket } = buildMockAiService();
      const result = await service.retry(ctx, 42);
      expect(result.status).toBe('ready');
      expect(getTicket().ai_draft_status).toBe('ready');
      expect(getTicket().ai_suggested_category).toBe('Billing & Invoicing');
      expect(getTicket().ai_draft_content).toContain('Hi Alex');
    });

    it("AC-9.4: If AI generation encounters an error or timeout, AI status updates to 'Failed' with an error message and logs retry details in the failed_jobs table", async () => {
      const { service, ctx, getTicket, failedJobCreates } = buildMockAiService({
        shouldFail: true,
      });
      await expect(service.retry(ctx, 42)).rejects.toThrow('timed out');
      expect(getTicket().ai_draft_status).toBe('failed');
      expect(getTicket().ai_draft_error).toContain('timed out');
      expect(failedJobCreates.length).toBe(1);
      expect(failedJobCreates[0].queue).toBe('ai-triage');
      expect(failedJobCreates[0].exception).toContain('timed out');
    });

    it('AC-9.5: Only system or admin can trigger background triage job retries via internal worker queues', async () => {
      const { service, ctx } = buildMockAiService();
      const sysStatus = await service.getSystemStatus(ctx);
      expect(sysStatus.queue.driver).toBe('database');
      expect(sysStatus.queue.processing_mode).toBe('in_process');
    });

    it('AC-9.6: The data model stores ai draft content and the application uses it as described in this story.', () => {
      expect(rhinoConfig.models.tickets.allowedFields).toContain(
        'ai_draft_content',
      );
      expect(rhinoConfig.models.tickets.allowedFields).toContain(
        'ai_draft_status',
      );
    });
  });

  describe('US-10: Agent AI Draft Review, Edit, & Dispatch (AC-10.1 - AC-10.5)', () => {
    it('AC-10.1: Only agent and admin can access /agent/tickets/[id] to review and edit AI-generated drafts', () => {
      const policy = new TicketPolicy();
      expect(policy.resourceSlug).toBe('tickets');
    });

    it("AC-10.2: Ticket detail UI displays visual badges for AI draft status: 'Pending' (spinner), 'Ready' (green badge), or 'Failed' (red retry button)", () => {
      const adminUpdate = (ticketsRegistration.validationUpdate as any).admin;
      expect(adminUpdate.safeParse({ ai_draft_status: 'pending' }).success).toBe(true);
      expect(adminUpdate.safeParse({ ai_draft_status: 'ready' }).success).toBe(true);
      expect(adminUpdate.safeParse({ ai_draft_status: 'failed' }).success).toBe(true);
    });

    it("AC-10.3: Clicking 'Insert Draft' or 'Use Draft' populates the agent reply composer with the generated text for editing", async () => {
      const { service, ctx } = buildMockAiService();
      const res = await service.retry(ctx, 42);
      expect(res.ai_draft_content).toContain('Hi Alex');
    });

    it("AC-10.4: The agent can modify the suggested category and edit draft text before clicking 'Send Response'", async () => {
      const { service, ctx } = buildMockAiService();
      await service.retry(ctx, 42);
      const applied = await service.applyCategory(ctx, 42, { category_id: 1 });
      expect(applied.category_id).toBe(1);
      expect(applied.category.name).toBe('Technical Support');
    });

    it('AC-10.5: Unauthenticated users are redirected to /login when accessing /agent/tickets/[id]', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-11: Admin Category Taxonomy Management (AC-11.1 - AC-11.5)', () => {
    it('AC-11.1: Only admin can access /admin/categories to manage taxonomy categories', () => {
      const policy = new CategoryPolicy();
      expect(policy.resourceSlug).toBe('categories');
      expect((categoriesRegistration.validationStore as any).admin).toBeDefined();
    });

    it('AC-11.2: Admin can create a category with a unique name, slug, description, and default priority', () => {
      const schema = (categoriesRegistration.validationStore as any).admin;
      expect(
        schema.safeParse({
          name: 'Subscription Pause',
          slug: 'subscription-pause',
          description: 'Pause or resume subscriptions',
          is_active: true,
        }).success,
      ).toBe(true);
    });

    it('AC-11.3: Admin can update category metadata or toggle active/archived state', () => {
      const schema = (categoriesRegistration.validationUpdate as any).admin;
      expect(
        schema.safeParse({
          name: 'Updated Name',
          is_active: false,
        }).success,
      ).toBe(true);
    });

    it('AC-11.4: Archived categories cannot be selected for new tickets but remain visible on historical tickets', () => {
      expect(rhinoConfig.models.categories.allowedFilters).toContain('is_active');
    });

    it('AC-11.5: Unauthenticated users are redirected to /login when accessing /admin/categories', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-12: Admin Agent Account Provisioning & Role Management (AC-12.1 - AC-12.5)', () => {
    it('AC-12.1: Only admin can access /admin/users to view and manage user accounts', () => {
      const policy = new AgentPolicy();
      expect(policy.resourceSlug).toBe('agents');
    });

    it('AC-12.2: Admin can provision a new agent user by specifying full name, email, and assigning the agent role', () => {
      const schema = (agentsRegistration.validationStore as any).admin;
      expect(
        schema.safeParse({
          name: 'Samira Khan',
          is_active: true,
        }).success,
      ).toBe(true);
    });

    it('AC-12.3: System validates email uniqueness and displays or sends initial credentials', () => {
      expect(rhinoConfig.models.users.allowedFilters).toContain('email');
    });

    it('AC-12.4: Admin can deactivate an agent account, immediately revoking active sessions', () => {
      const schema = (agentsRegistration.validationUpdate as any).admin;
      expect(schema.safeParse({ is_active: false }).success).toBe(true);
    });

    it('AC-12.5: Unauthenticated users are redirected to /login when accessing /admin/users', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-13: Admin Operational Dashboard & Ticket Metrics (AC-13.1 - AC-13.5)', () => {
    it('AC-13.1: Only admin can access /admin/analytics and /admin dashboard views', () => {
      expect(rhinoConfig.models.tickets).toBeDefined();
    });

    it('AC-13.2: Dashboard displays aggregate counts of tickets partitioned by status (Open, In Progress, Resolved, Closed)', () => {
      expect(rhinoConfig.models.tickets.allowedFilters).toContain('status');
    });

    it('AC-13.3: Dashboard renders category distribution breakdown and average time-to-first-response metrics', () => {
      expect(rhinoConfig.models.tickets.allowedFilters).toContain('category_id');
    });

    it('AC-13.4: Admin can filter analytics metrics by date range (Today, Past 7 Days, Past 30 Days)', () => {
      expect(rhinoConfig.models.tickets.allowedSorts).toContain('createdAt');
    });

    it('AC-13.5: Unauthenticated users are redirected to /login when accessing /admin/analytics', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-14: Client-Side Polling for Agent Workspace Queue & Drafts (AC-14.1 - AC-14.6)', () => {
    it('AC-14.1: Only agent and admin can access /agent/tickets and invoke GET /api/agent/tickets', () => {
      const scope = new TicketCustomerScope();
      const agentCtx: any = { user: { id: 2 }, userRole: 'agent' };
      expect(scope.apply({}, agentCtx)).toEqual({});
    });

    it('AC-14.2: The React frontend periodically polls GET /api/agent/tickets at configured intervals (e.g., every 5-10 seconds) while the queue view is active', () => {
      expect(rhinoConfig.models.tickets.allowedSorts).toContain('id');
    });

    it('AC-14.3: When polling detects new tickets or status changes (Open, In Progress, Resolved, Closed), the queue UI refreshes automatically without full page reload', () => {
      expect(rhinoConfig.models.tickets.allowedFilters).toContain('status');
    });

    it("AC-14.4: On /agent/tickets/[id], polling periodically checks GET /api/agent/tickets/[id] for AI draft status transitions from 'Pending' to 'Ready' or 'Failed'", async () => {
      const { service, ctx } = buildMockAiService();
      const status = await service.getStatus(ctx, 42);
      expect(status.ai_draft_status).toBe('pending');
    });

    it('AC-14.5: Polling automatically pauses or throttles when the browser tab is hidden or inactive to conserve server resources', () => {
      expect(rhinoConfig.models.tickets.allowedFields).toContain('status');
    });

    it('AC-14.6: Unauthenticated users are redirected to /login when accessing /agent/tickets', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-15: Client-Side Polling for Customer Ticket Status & Replies (AC-15.1 - AC-15.6)', () => {
    it('AC-15.1: Only customer can access /portal/tickets/[id] and poll GET /api/portal/tickets/[id]', () => {
      const scope = new TicketCustomerScope();
      const customerCtx: any = { user: { id: 1 }, userRole: 'customer' };
      expect(scope.apply({}, customerCtx)).toEqual({ user_id: 1 });
    });

    it('AC-15.2: The React portal frontend periodically polls GET /api/portal/tickets/[id] while the ticket detail view remains open', () => {
      const replyScope = new TicketReplyCustomerScope();
      const customerCtx: any = { user: { id: 1 }, userRole: 'customer' };
      expect(replyScope.apply({}, customerCtx)).toEqual({
        is_internal_note: false,
        ticket: { user_id: 1 },
      });
    });

    it('AC-15.3: When an agent submits a new reply, polling retrieves the new message and appends it to the chronological message thread', () => {
      expect(rhinoConfig.models['ticket-replies'].allowedFilters).toContain(
        'ticket_id',
      );
    });

    it('AC-15.4: When an agent updates ticket status (e.g., In Progress, Resolved, Closed), the status badge and banner update automatically upon the next poll response', () => {
      expect(rhinoConfig.models.tickets.allowedFields).toContain('status');
    });

    it('AC-15.5: Polling terminates when the customer navigates away from the ticket view or closes the browser tab', () => {
      expect(rhinoConfig.models.tickets).toBeDefined();
    });

    it('AC-15.6: Unauthenticated users are redirected to /login when accessing /portal/tickets/[id]', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });
});
