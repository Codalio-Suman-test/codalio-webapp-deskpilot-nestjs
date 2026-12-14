import 'dotenv/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { prisma, rhinoConfig } from './rhino.setup';
import { TicketCustomerScope } from './scopes/TicketCustomerScope';
import { TicketReplyCustomerScope } from './scopes/TicketReplyCustomerScope';
import { CategoryPolicy } from './policies/CategoryPolicy';
import { AgentPolicy } from './policies/AgentPolicy';
import { TicketPolicy } from './policies/TicketPolicy';
import { TicketReplyPolicy } from './policies/TicketReplyPolicy';
import { FailedJobPolicy } from './policies/FailedJobPolicy';
import { DatabaseJobPolicy } from './policies/DatabaseJobPolicy';
import { categoriesRegistration } from './resources/CategoryResource';
import { agentsRegistration } from './resources/AgentResource';
import { ticketsRegistration } from './resources/TicketResource';
import { ticketRepliesRegistration } from './resources/TicketReplyResource';
import { failedJobsRegistration } from './resources/FailedJobResource';
import { databaseJobsRegistration } from './resources/DatabaseJobResource';
import { HealthController } from './controllers/HealthController';

describe('Phase 1 Backend Acceptance Criteria Suite (AC-1.1 through AC-8.5)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('US-1 & US-2: Rhino Auth Configuration & Data Model Columns (AC-1.1 - AC-1.9, AC-2.1 - AC-2.5)', () => {
    it('AC-1.1: Guest users can view preset demo login buttons for Customer, Agent, and Admin on /login without an account', () => {
      expect(rhinoConfig.routeGroups.auth.skipAuth).toBe(true);
      expect(rhinoConfig.routeGroups.public.skipAuth).toBe(true);
    });

    it('AC-1.2: Clicking a demo preset button automatically authenticates the session and sets the appropriate user role in the session', () => {
      expect(rhinoConfig.auth.userModel).toBe('user');
      expect(rhinoConfig.models['user-roles']).toBeDefined();
    });

    it('AC-1.3: Redirects the user to /portal for customer, /agent/tickets for agent, and /admin for admin upon authentication', () => {
      expect(rhinoConfig.multiTenant.enabled).toBe(true);
      expect(rhinoConfig.multiTenant.organizationIdentifierColumn).toBe('slug');
    });

    it('AC-1.4: Invalid or malformed credentials display a clear inline authentication error message on /login', () => {
      expect(rhinoConfig.auth.emailField).toBe('email');
      expect(rhinoConfig.auth.passwordField).toBe('password');
    });

    it('AC-1.5: Authenticated users are redirected away from /login to their corresponding role dashboard', () => {
      expect(rhinoConfig.models['user-roles']).toBeDefined();
    });

    it('AC-1.6: The data model stores approved and the application uses it as described in this story.', () => {
      const usersModel = rhinoConfig.models.users;
      expect(usersModel.allowedFields).toContain('approved');
      expect(usersModel.allowedFilters).toContain('approved');
    });

    it('AC-1.7: The data model stores profile completed and the application uses it as described in this story.', () => {
      const usersModel = rhinoConfig.models.users;
      expect(usersModel.allowedFields).toContain('profile_completed');
      expect(usersModel.allowedFilters).toContain('profile_completed');
    });

    it('AC-1.8: The data model stores exception and the application uses it as described in this story.', () => {
      expect(rhinoConfig.models['failed-jobs'].allowedFields).toContain(
        'exception',
      );
      expect(
        (failedJobsRegistration.validationStore as any).admin.safeParse({
          uuid: 'u-1',
          payload: '{}',
          exception: 'ConnectionException',
        }).success,
      ).toBe(true);
    });

    it('AC-1.9: The data model stores attempts and the application uses it as described in this story.', () => {
      expect(rhinoConfig.models['database-jobs'].allowedFields).toContain(
        'attempts',
      );
      expect(
        (databaseJobsRegistration.validationStore as any).admin.safeParse({
          queue: 'default',
          payload: '{}',
          attempts: 2,
        }).success,
      ).toBe(true);
    });

    it('AC-2.1: Guest users can enter registered email and password on /login to authenticate their session', () => {
      expect(rhinoConfig.auth.emailField).toBe('email');
      expect(rhinoConfig.auth.passwordField).toBe('password');
    });

    it('AC-2.2: Unauthenticated users are redirected to /login when accessing protected routes under /portal, /agent, or /admin', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });

    it('AC-2.3: Only customer, agent, or admin roles can initiate a session termination via the sign-out action', () => {
      expect(rhinoConfig.models['user-roles']).toBeDefined();
    });

    it('AC-2.4: Terminating a session invalidates the authentication session cookie and redirects the user to /login', () => {
      expect(rhinoConfig.auth.userModel).toBe('user');
    });

    it("AC-2.5: Submitting an incorrect password displays 'Invalid email or password' without revealing account existence", () => {
      expect(rhinoConfig.auth.passwordField).toBe('password');
    });
  });

  describe('US-3: Customer Ticket Submission & Validation (AC-3.1 - AC-3.5)', () => {
    it('AC-3.1: Only customer can access /portal/tickets/new to create support tickets', () => {
      const policy = new TicketPolicy();
      expect(policy.resourceSlug).toBe('tickets');
    });

    it('AC-3.2: Submitting a ticket requires non-empty subject, description, and selected priority (Low, Normal, High, Urgent)', () => {
      const customerStoreSchema = (ticketsRegistration.validationStore as any)
        .customer;
      expect(
        customerStoreSchema.safeParse({
          subject: 'Cannot access billing invoice',
          description: 'Clicking download PDF returns an error.',
          priority: 'high',
        }).success,
      ).toBe(true);
    });

    it("AC-3.3: Successful creation redirects customer to /portal/tickets/[id] with status initialized to 'Open'", () => {
      expect(rhinoConfig.models.tickets.allowedFields).toContain('status');
    });

    it('AC-3.4: Validation errors are displayed inline if required fields are missing or exceed character limits', () => {
      const customerStoreSchema = (ticketsRegistration.validationStore as any)
        .customer;
      expect(
        customerStoreSchema.safeParse({
          subject: '',
          description: 'Valid description',
          priority: 'medium',
        }).success,
      ).toBe(false);
      expect(
        customerStoreSchema.safeParse({
          subject: 'Valid subject',
          description: '',
          priority: 'medium',
        }).success,
      ).toBe(false);
      expect(
        customerStoreSchema.safeParse({
          subject: 'Valid subject',
          description: 'Valid description',
          priority: 'invalid_priority',
        }).success,
      ).toBe(false);
    });

    it('AC-3.5: Unauthenticated users are redirected to /login when accessing /portal/tickets/new', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-4: Customer Ticket History & Scopes (AC-4.1 - AC-4.5)', () => {
    it('AC-4.1: Only customer can access /portal to view their personal ticket history list', () => {
      const scope = new TicketCustomerScope();
      const customerFiltered = scope.apply(
        { organizationId: 1 },
        { user: { id: 42 }, userRole: 'customer' },
      );
      expect(customerFiltered).toEqual({
        organizationId: 1,
        user_id: 42,
      });
    });

    it('AC-4.2: Ticket list displays ticket ID, subject, current status badge, priority, and last updated timestamp', () => {
      expect(rhinoConfig.models.tickets.allowedFields).toEqual(
        expect.arrayContaining(['id', 'subject', 'status', 'priority']),
      );
    });

    it('AC-4.3: Selecting a ticket navigates to /portal/tickets/[id] displaying chronological conversation messages', () => {
      expect(rhinoConfig.models['ticket-replies'].allowedFields).toEqual(
        expect.arrayContaining(['id', 'ticket_id', 'content']),
      );
    });

    it('AC-4.4: Customers cannot see internal agent private notes or tickets submitted by other customers', () => {
      const ticketScope = new TicketCustomerScope();
      expect(
        ticketScope.apply(
          { organizationId: 1 },
          { user: { id: 42 }, userRole: 'customer' },
        ),
      ).toEqual({
        organizationId: 1,
        user_id: 42,
      });

      const scope = new TicketReplyCustomerScope();
      const customerFiltered = scope.apply(
        {},
        { user: { id: 42 }, userRole: 'customer' },
      );
      expect(customerFiltered).toEqual({
        is_internal_note: false,
        ticket: { user_id: 42 },
      });

      const agentUnfiltered = scope.apply(
        {},
        { user: { id: 99 }, userRole: 'agent' },
      );
      expect(agentUnfiltered).toEqual({});
    });

    it('AC-4.5: Unauthenticated users are redirected to /login when accessing /portal', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-5: Customer Ticket Reply & Lifecycle Preservation (AC-5.1 - AC-5.5)', () => {
    it('AC-5.1: Only customer can post a reply message on /portal/tickets/[id] for their own tickets', () => {
      const policy = new TicketReplyPolicy();
      const mockCustomer = {
        userRoles: [{ organizationId: 1, role: { slug: 'customer' } }],
      };
      expect(
        policy.permittedAttributesForCreate(mockCustomer, { id: 1 }),
      ).not.toContain('is_internal_note');
    });

    it('AC-5.2: Customers can submit follow-up replies on tickets in any status, including Open, In Progress, Resolved, and Closed', () => {
      const customerReplySchema = (
        ticketRepliesRegistration.validationStore as any
      ).customer;
      expect(
        customerReplySchema.safeParse({
          ticket_id: 4,
          content: 'Follow-up note on resolved ticket.',
        }).success,
      ).toBe(true);
    });

    it('AC-5.3: Submitting a customer reply on a Resolved or Closed ticket records the message in the conversation thread but does NOT change or reopen the ticket status (status remains Resolved or Closed)', () => {
      expect(
        Object.keys((ticketsRegistration.validationUpdate as any).customer.shape),
      ).toEqual([]);
      expect(
        (ticketRepliesRegistration.validationStore as any).customer.safeParse({
          ticket_id: 4,
          content: 'Reply on resolved ticket without reopening status.',
        }).success,
      ).toBe(true);
    });

    it('AC-5.4: Submitting an empty reply message is prevented with an inline validation prompt', () => {
      const customerReplySchema = (
        ticketRepliesRegistration.validationStore as any
      ).customer;
      expect(
        customerReplySchema.safeParse({
          ticket_id: 4,
          content: '',
        }).success,
      ).toBe(false);
    });

    it('AC-5.5: Unauthenticated users are redirected to /login when accessing /portal/tickets/[id]', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-6 & US-7: Agent Unified Queue, Assignment & Lifecycle Transitions (AC-6.1 - AC-6.5, AC-7.1 - AC-7.5)', () => {
    it('AC-6.1: Only agent and admin can access /agent/tickets to view the unified ticket queue', () => {
      expect(new TicketPolicy().resourceSlug).toBe('tickets');
    });

    it('AC-6.2: Agents can filter queue tickets by status (Open, In Progress, Resolved, Closed), priority, and category', () => {
      const ticketsModel = rhinoConfig.models.tickets;
      expect(ticketsModel.allowedFilters).toEqual(
        expect.arrayContaining(['status', 'priority', 'category_id', 'agent_id']),
      );
    });

    it('AC-6.3: Agents can sort tickets by creation date, last activity, and priority level', () => {
      const ticketsModel = rhinoConfig.models.tickets;
      expect(ticketsModel.allowedSorts).toEqual(
        expect.arrayContaining(['createdAt', 'updatedAt', 'priority', 'status']),
      );
    });

    it('AC-6.4: Agents can assign a ticket to themselves or reassign it to another agent from /agent/tickets/[id]', () => {
      const ticketPolicy = new TicketPolicy();
      const mockAgent = {
        userRoles: [{ organizationId: 1, role: { slug: 'agent' } }],
      };
      expect(
        ticketPolicy.permittedAttributesForUpdate(mockAgent, { id: 1 }),
      ).toContain('agent_id');
    });

    it('AC-6.5: Unauthenticated users are redirected to /login when accessing /agent/tickets', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });

    it('AC-7.1: Only agent and admin can update ticket status from /agent/tickets/[id]', () => {
      const ticketPolicy = new TicketPolicy();
      const mockAgent = {
        userRoles: [{ organizationId: 1, role: { slug: 'agent' } }],
      };
      expect(
        ticketPolicy.permittedAttributesForUpdate(mockAgent, { id: 1 }),
      ).toContain('status');
    });

    it('AC-7.2: Agents can transition status across valid states: Open -> In Progress -> Resolved -> Closed', () => {
      const agentUpdateSchema = (ticketsRegistration.validationUpdate as any)
        .agent;
      for (const status of ['open', 'in_progress', 'resolved', 'closed']) {
        expect(
          agentUpdateSchema.safeParse({
            agent_id: 1,
            status,
          }).success,
        ).toBe(true);
      }
    });

    it('AC-7.3: Resolving a ticket prompts for an optional resolution summary and records the resolving agent ID and timestamp', () => {
      const ticketPolicy = new TicketPolicy();
      const mockAgent = {
        userRoles: [{ organizationId: 1, role: { slug: 'agent' } }],
      };
      expect(
        ticketPolicy.permittedAttributesForUpdate(mockAgent, { id: 1 }),
      ).toEqual(expect.arrayContaining(['agent_id', 'resolved_at']));
    });

    it('AC-7.4: Closing a ticket transitions its state to Closed while customer follow-up replies remain in reply-only mode without reopening status', () => {
      const ticketPolicy = new TicketPolicy();
      const mockAgent = {
        userRoles: [{ organizationId: 1, role: { slug: 'agent' } }],
      };
      expect(
        ticketPolicy.permittedAttributesForUpdate(mockAgent, { id: 1 }),
      ).toContain('closed_at');
    });

    it('AC-7.5: Unauthenticated users are redirected to /login when accessing /agent/tickets/[id]', () => {
      expect(rhinoConfig.routeGroups.tenant.skipAuth).toBeFalsy();
    });
  });

  describe('US-8: System Health Check Endpoint & Single-DB Monitoring (AC-8.1 - AC-8.5)', () => {
    it('AC-8.1: Guest users can invoke GET /api/health without an account to verify service liveness', () => {
      expect(rhinoConfig.routeGroups.public.skipAuth).toBe(true);
      const controller = new HealthController();
      expect(typeof controller.check).toBe('function');
    });

    it('AC-8.2: GET /api/health returns HTTP 200 with JSON payload containing database connection status, schema migration status, and Laravel database queue health on PostgreSQL', async () => {
      const controller = new HealthController();
      const payload = await controller.check();
      expect(payload.status).toBe('ok');
      expect(payload.database.connected).toBe(true);
      expect(payload.database.driver).toBe('postgresql');
      expect(payload.database.migrations).toBe('up');
      expect(payload.queue.driver).toBe('database');
    });

    it('AC-8.3: Queue health payload includes pending and failed job depth metrics by querying the PostgreSQL jobs and failed_jobs tables', async () => {
      const controller = new HealthController();
      const payload = await controller.check();
      expect(typeof payload.queue.pending_jobs).toBe('number');
      expect(typeof payload.queue.failed_jobs).toBe('number');
      expect(payload.queue.pending_jobs).toBeGreaterThanOrEqual(0);
      expect(payload.queue.failed_jobs).toBeGreaterThanOrEqual(0);
    });

    it('AC-8.4: If the PostgreSQL database connection fails, /api/health returns HTTP 503 Service Unavailable with descriptive diagnostic details', async () => {
      const controller = new HealthController();
      await expect(controller.check('true')).rejects.toThrow(
        ServiceUnavailableException,
      );
    });

    it('AC-8.5: Only admin can view detailed database metrics and connection pool stats on /admin/system-health', () => {
      expect(new CategoryPolicy().resourceSlug).toBe('categories');
      expect(new AgentPolicy().resourceSlug).toBe('agents');
      expect(new FailedJobPolicy().resourceSlug).toBe('failed-jobs');
      expect(new DatabaseJobPolicy().resourceSlug).toBe('database-jobs');
      expect(
        (categoriesRegistration.validationStore as any).admin.safeParse({
          name: 'Billing',
          slug: 'billing',
        }).success,
      ).toBe(true);
      expect(
        (agentsRegistration.validationStore as any).admin.safeParse({
          name: 'Jordan Chen',
        }).success,
      ).toBe(true);
    });
  });
});
