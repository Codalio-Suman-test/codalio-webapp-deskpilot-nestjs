import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { configureDeskPilotApp } from './../src/bootstrap';
import { prisma } from './../src/rhino.setup';
import { HealthController } from './../src/controllers/HealthController';

describe('DeskPilot NestJS Phase 1 E2E (Supertest)', () => {
  let app: INestApplication;
  let adminToken: string;
  let viewerToken: string;
  let outsiderToken: string;
  let customerToken: string;
  let agentToken: string;
  let morganAdminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureDeskPilotApp(app);
    await app.init();

    // Authenticate host-runtime contract logins and demo presets
    const adminLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'administrator@example.com', password: 'password' })
      .expect(201);
    adminToken = adminLogin.body.token;
    expect(adminLogin.body.organization_slug).toBe('demo-org');

    const viewerLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'viewer@example.com', password: 'password' })
      .expect(201);
    viewerToken = viewerLogin.body.token;
    expect(viewerLogin.body.organization_slug).toBe('demo-org');

    const outsiderLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'outsider@example.com', password: 'password' })
      .expect(201);
    outsiderToken = outsiderLogin.body.token;
    expect(outsiderLogin.body.organization_slug).toBe('runtime-other-org');

    const customerLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'alex.rivera@acme.io', password: 'password123' })
      .expect(201);
    customerToken = customerLogin.body.token;

    const agentLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'jordan.chen@deskpilot.io', password: 'password123' })
      .expect(201);
    agentToken = agentLogin.body.token;

    const morganLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'morgan.vance@deskpilot.io', password: 'password123' })
      .expect(201);
    morganAdminToken = morganLogin.body.token;
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  // ---------------------------------------------------------------------------
  // US-1 & US-2: Demo Preset Authentication, Credentials Auth, Logout & Data Model
  // ---------------------------------------------------------------------------
  describe('US-1 & US-2: Authentication, Role Presets & Data Model Columns', () => {
    it('AC-1.2, AC-1.3, AC-2.1: authenticates Customer, Agent, and Admin presets and resolves user-roles', async () => {
      const customerRoles = await request(app.getHttpServer())
        .get('/api/demo-org/user-roles?include=role')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      expect(Array.isArray(customerRoles.body.data)).toBe(true);
      expect(
        customerRoles.body.data.some((r: any) => r.role?.slug === 'customer'),
      ).toBe(true);

      const agentRoles = await request(app.getHttpServer())
        .get('/api/demo-org/user-roles?include=role')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);
      expect(
        agentRoles.body.data.some((r: any) => r.role?.slug === 'agent'),
      ).toBe(true);

      const adminRoles = await request(app.getHttpServer())
        .get('/api/demo-org/user-roles?include=role')
        .set('Authorization', `Bearer ${morganAdminToken}`)
        .expect(200);
      expect(
        adminRoles.body.data.some((r: any) => r.role?.slug === 'admin'),
      ).toBe(true);
    });

    it('AC-1.4, AC-2.5: rejects invalid credentials with 401 and "Invalid email or password"', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'alex.rivera@acme.io', password: 'wrong-password' })
        .expect(401);
      expect(JSON.stringify(res.body)).toContain('Invalid email or password');
    });

    it('AC-2.2: rejects unauthenticated requests to protected tenant endpoints with 401', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/tickets')
        .expect(401);
    });

    it('AC-2.3, AC-2.4: allows authenticated users to terminate session via POST /api/auth/logout', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(201);
      expect(res.body.success).toBe(true);
    });

    it('AC-1.6: The data model stores approved and the application uses it as described in this story.', async () => {
      const usersRes = await request(app.getHttpServer())
        .get('/api/demo-org/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      const alexRow = usersRes.body.data.find(
        (u: any) => u.email === 'alex.rivera@acme.io',
      );
      expect(alexRow).toBeDefined();
      expect(alexRow.approved).toBe(true);

      const user2Row = usersRes.body.data.find(
        (u: any) => u.email === 'user2@example.com',
      );
      expect(user2Row).toBeDefined();
      expect(user2Row.approved).toBe(false);
    });

    it('AC-1.7: The data model stores profile completed and the application uses it as described in this story.', async () => {
      const usersRes = await request(app.getHttpServer())
        .get('/api/demo-org/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      const alexRow = usersRes.body.data.find(
        (u: any) => u.email === 'alex.rivera@acme.io',
      );
      expect(alexRow).toBeDefined();
      expect(alexRow.profile_completed).toBe(true);

      const user2Row = usersRes.body.data.find(
        (u: any) => u.email === 'user2@example.com',
      );
      expect(user2Row).toBeDefined();
      expect(user2Row.profile_completed).toBe(false);
    });

    it('AC-1.8: The data model stores exception and the application uses it as described in this story.', async () => {
      const failedJobsRes = await request(app.getHttpServer())
        .get('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(failedJobsRes.body.data.length).toBeGreaterThan(0);
      expect(
        failedJobsRes.body.data.some((f: any) =>
          String(f.exception).includes('ConnectionException'),
        ),
      ).toBe(true);
    });

    it('AC-1.9: The data model stores attempts and the application uses it as described in this story.', async () => {
      const dbJobsRes = await request(app.getHttpServer())
        .get('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      expect(dbJobsRes.body.data.length).toBeGreaterThan(0);
      expect(typeof dbJobsRes.body.data[0].attempts).toBe('number');
    });
  });

  // ---------------------------------------------------------------------------
  // Blueprint Resource 1: Categories (slug: categories)
  // ---------------------------------------------------------------------------
  describe('Blueprint Resource: categories', () => {
    it('authorized valid creation uses .expect(201)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/demo-org/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'API & Webhooks',
          slug: `api-webhooks-${Date.now()}`,
          description: 'Webhook delivery and REST API integration questions',
          is_active: true,
        })
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.name).toBe('API & Webhooks');

      // Update & delete
      await request(app.getHttpServer())
        .put(`/api/demo-org/categories/${res.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'API & Webhooks Updated' })
        .expect(200);

      await request(app.getHttpServer())
        .delete(`/api/demo-org/categories/${res.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(204);
    });

    it('denied valid creation uses .expect(403)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/categories')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          name: 'Unauthorized Category',
          slug: 'unauth-category',
          is_active: true,
        })
        .expect(403);
    });

    it('authorized invalid payload uses .expect(422)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '', slug: '' })
        .expect(422);
    });

    it('cross-tenant access uses outsider belonging only to runtime-other-org and expects 404', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/categories')
        .set('Authorization', `Bearer ${outsiderToken}`)
        .expect(404);
    });
  });

  // ---------------------------------------------------------------------------
  // Blueprint Resource 2: Agents (slug: agents)
  // ---------------------------------------------------------------------------
  describe('Blueprint Resource: agents', () => {
    it('authorized valid creation uses .expect(201)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/demo-org/agents')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Taylor Triage',
          is_active: true,
        })
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.name).toBe('Taylor Triage');
    });

    it('denied valid creation uses .expect(403)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/agents')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          name: 'Unauthorized Agent',
          is_active: true,
        })
        .expect(403);
    });

    it('authorized invalid payload uses .expect(422)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/agents')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '' })
        .expect(422);
    });

    it('cross-tenant access uses outsider belonging only to runtime-other-org and expects 404', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/agents')
        .set('Authorization', `Bearer ${outsiderToken}`)
        .expect(404);
    });
  });

  // ---------------------------------------------------------------------------
  // Blueprint Resource 3: Tickets (slug: tickets) + US-3, US-4, US-6, US-7
  // ---------------------------------------------------------------------------
  describe('Blueprint Resource: tickets & US-3, US-4, US-6, US-7', () => {
    let customerCreatedTicketId: number;

    it('authorized valid creation uses .expect(201) and initializes status to open (AC-3.2, AC-3.3)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          subject: 'Production database connection spike',
          description:
            'Seeing connection pool exhaustion on EU-West primary node.',
          priority: 'high',
        })
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.status).toBe('open');
      expect(res.body.priority).toBe('high');
      expect(res.body.user_id).toBeDefined();
      customerCreatedTicketId = res.body.id;
    });

    it('denied valid creation uses .expect(403)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          subject: 'Viewer ticket attempt',
          description: 'Should be rejected with 403',
          priority: 'low',
        })
        .expect(403);
    });

    it('authorized invalid payload uses .expect(422) (AC-3.4)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          subject: '',
          description: '',
        })
        .expect(422);
    });

    it('cross-tenant access uses outsider belonging only to runtime-other-org and expects 404', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${outsiderToken}`)
        .expect(404);
    });

    it('AC-4.2, AC-4.4: customer ticket list only returns customer-owned tickets', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      const list = res.body.data;
      expect(list.length).toBeGreaterThan(0);
      // Ticket owned by secondCustomer ('Custom domain SSL certificate renewal failed') must NOT be visible to Alex
      expect(
        list.some((t: any) =>
          String(t.subject).includes(
            'Custom domain SSL certificate renewal failed',
          ),
        ),
      ).toBe(false);
    });

    it('AC-6.2, AC-6.3, AC-6.4, AC-7.1, AC-7.2, AC-7.3, AC-7.4: agent filters, sorts, assigns, and transitions ticket lifecycle states', async () => {
      // Filter by status=open
      const openQueue = await request(app.getHttpServer())
        .get('/api/demo-org/tickets?filter[status]=open&sort=-createdAt')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);
      expect(openQueue.body.data.every((t: any) => t.status === 'open')).toBe(
        true,
      );

      // Look up agent record
      const agentsRes = await request(app.getHttpServer())
        .get('/api/demo-org/agents')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);
      const agentId = agentsRes.body.data[0].id;

      // Assign ticket & transition Open -> In Progress
      const inProgressRes = await request(app.getHttpServer())
        .put(`/api/demo-org/tickets/${customerCreatedTicketId}`)
        .set('Authorization', `Bearer ${agentToken}`)
        .send({ agent_id: agentId, status: 'in_progress' })
        .expect(200);
      expect(inProgressRes.body.agent_id).toBe(agentId);
      expect(inProgressRes.body.status).toBe('in_progress');

      // Transition In Progress -> Resolved (auto-populates resolved_at)
      const resolvedRes = await request(app.getHttpServer())
        .put(`/api/demo-org/tickets/${customerCreatedTicketId}`)
        .set('Authorization', `Bearer ${agentToken}`)
        .send({ status: 'resolved' })
        .expect(200);
      expect(resolvedRes.body.status).toBe('resolved');
      expect(resolvedRes.body.resolved_at).toBeTruthy();

      // Transition Resolved -> Closed (auto-populates closed_at)
      const closedRes = await request(app.getHttpServer())
        .put(`/api/demo-org/tickets/${customerCreatedTicketId}`)
        .set('Authorization', `Bearer ${agentToken}`)
        .send({ status: 'closed' })
        .expect(200);
      expect(closedRes.body.status).toBe('closed');
      expect(closedRes.body.closed_at).toBeTruthy();
    });
  });

  // ---------------------------------------------------------------------------
  // Blueprint Resource 4: TicketReplies (slug: ticket-replies) + US-4 & US-5
  // ---------------------------------------------------------------------------
  describe('Blueprint Resource: ticket-replies & US-4, US-5', () => {
    it('authorized valid creation uses .expect(201)', async () => {
      const ticketsRes = await request(app.getHttpServer())
        .get('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      const targetTicket = ticketsRes.body.data[0];

      const res = await request(app.getHttpServer())
        .post('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          ticket_id: targetTicket.id,
          content: 'Follow-up details from customer Alex Rivera.',
        })
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.content).toBe(
        'Follow-up details from customer Alex Rivera.',
      );
    });

    it('denied valid creation uses .expect(403)', async () => {
      const ticketsRes = await request(app.getHttpServer())
        .get('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
      const targetTicket = ticketsRes.body.data[0];

      await request(app.getHttpServer())
        .post('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          ticket_id: targetTicket.id,
          content: 'Viewer unauthorized reply',
        })
        .expect(403);
    });

    it('authorized invalid payload uses .expect(422) (AC-5.4)', async () => {
      const ticketsRes = await request(app.getHttpServer())
        .get('/api/demo-org/tickets')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      const targetTicket = ticketsRes.body.data[0];

      await request(app.getHttpServer())
        .post('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          ticket_id: targetTicket.id,
          content: '',
        })
        .expect(422);
    });

    it('cross-tenant access uses outsider belonging only to runtime-other-org and expects 404', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${outsiderToken}`)
        .expect(404);
    });

    it('AC-4.4: customer never sees internal agent notes (is_internal_note: true)', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      expect(
        res.body.data.every((r: any) => r.is_internal_note === false),
      ).toBe(true);
    });

    it('AC-5.2, AC-5.3, AC-7.4: customer reply on a Resolved or Closed ticket records message without reopening status', async () => {
      const resolvedRes = await request(app.getHttpServer())
        .get('/api/demo-org/tickets?filter[status]=resolved&per_page=50')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      const closedRes = await request(app.getHttpServer())
        .get('/api/demo-org/tickets?filter[status]=closed&per_page=50')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      const resolvedTicket = resolvedRes.body.data.find(
        (t: any) => t.status === 'resolved',
      );
      const closedTicket = closedRes.body.data.find(
        (t: any) => t.status === 'closed',
      );
      expect(resolvedTicket).toBeDefined();
      expect(closedTicket).toBeDefined();

      // Reply on resolved ticket
      await request(app.getHttpServer())
        .post('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          ticket_id: resolvedTicket.id,
          content:
            'Thanks again! Just adding a reference number for our records.',
        })
        .expect(201);

      const checkResolved = await request(app.getHttpServer())
        .get(`/api/demo-org/tickets/${resolvedTicket.id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      expect(checkResolved.body.status).toBe('resolved');

      // Reply on closed ticket
      await request(app.getHttpServer())
        .post('/api/demo-org/ticket-replies')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          ticket_id: closedTicket.id,
          content: 'Follow-up note on closed ticket.',
        })
        .expect(201);

      const checkClosed = await request(app.getHttpServer())
        .get(`/api/demo-org/tickets/${closedTicket.id}`)
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(200);
      expect(checkClosed.body.status).toBe('closed');
    });
  });

  // ---------------------------------------------------------------------------
  // Blueprint Resource 5: FailedJobs (slug: failed-jobs)
  // ---------------------------------------------------------------------------
  describe('Blueprint Resource: failed-jobs', () => {
    it('authorized valid creation uses .expect(201)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          uuid: `uuid-${Date.now()}`,
          connection: 'database',
          queue: 'ai-triage',
          payload: '{"job":"ProcessTicketAiDraft"}',
          exception: 'TimeoutException: LLM request exceeded 15000ms',
        })
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.exception).toContain('TimeoutException');
    });

    it('denied valid creation uses .expect(403)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          uuid: 'unauth-uuid',
          connection: 'database',
          queue: 'default',
          payload: '{}',
          exception: 'Error',
        })
        .expect(403);
    });

    it('authorized invalid payload uses .expect(422)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          uuid: '',
          payload: '',
          exception: '',
        })
        .expect(422);
    });

    it('cross-tenant access uses outsider belonging only to runtime-other-org and expects 404', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${outsiderToken}`)
        .expect(404);
    });
  });

  // ---------------------------------------------------------------------------
  // Blueprint Resource 6: DatabaseJobs (slug: database-jobs)
  // ---------------------------------------------------------------------------
  describe('Blueprint Resource: database-jobs', () => {
    it('authorized valid creation uses .expect(201)', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          queue: 'ai-triage',
          payload: '{"job":"ProcessTicketAiDraft","ticketId":1}',
          attempts: 1,
        })
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.attempts).toBe(1);
    });

    it('denied valid creation uses .expect(403)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${viewerToken}`)
        .send({
          queue: 'default',
          payload: '{}',
          attempts: 0,
        })
        .expect(403);
    });

    it('authorized invalid payload uses .expect(422)', async () => {
      await request(app.getHttpServer())
        .post('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          payload: '',
        })
        .expect(422);
    });

    it('cross-tenant access uses outsider belonging only to runtime-other-org and expects 404', async () => {
      await request(app.getHttpServer())
        .get('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${outsiderToken}`)
        .expect(404);
    });
  });

  // ---------------------------------------------------------------------------
  // US-8: Public System Health Endpoint (/api/health) & Single-DB Monitoring
  // ---------------------------------------------------------------------------
  describe('US-8: System Health Check Endpoint (/api/health)', () => {
    it('AC-8.1: Guest users can invoke GET /api/health without an account to verify service liveness', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/health')
        .expect(200);
      expect(res.body.status).toBe('ok');
    });

    it('AC-8.2: GET /api/health returns HTTP 200 with JSON payload containing database connection status, schema migration status, and Laravel database queue health on PostgreSQL', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/health')
        .expect(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.database.connected).toBe(true);
      expect(res.body.database.driver).toBe('postgresql');
      expect(res.body.database.migrations).toBe('up');
      expect(res.body.queue.driver).toBe('database');
    });

    it('AC-8.3: Queue health payload includes pending and failed job depth metrics by querying the PostgreSQL jobs and failed_jobs tables', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/health')
        .expect(200);
      expect(typeof res.body.queue.pending_jobs).toBe('number');
      expect(res.body.queue.pending_jobs).toBeGreaterThan(0);
      expect(typeof res.body.queue.failed_jobs).toBe('number');
      expect(res.body.queue.failed_jobs).toBeGreaterThan(0);
    });

    it('AC-8.4: If the PostgreSQL database connection fails, /api/health returns HTTP 503 Service Unavailable with descriptive diagnostic details', async () => {
      HealthController.simulateDbFailure = true;
      try {
        const res = await request(app.getHttpServer())
          .get('/api/health')
          .expect(503);
        expect(res.body.status).toBe('error');
        expect(res.body.database.connected).toBe(false);
      } finally {
        HealthController.simulateDbFailure = false;
      }
    });

    it('AC-8.5: Only admin can view detailed database metrics and connection pool stats on /admin/system-health', async () => {
      const adminDbJobs = await request(app.getHttpServer())
        .get('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${morganAdminToken}`)
        .expect(200);
      expect(Array.isArray(adminDbJobs.body.data)).toBe(true);

      const adminFailedJobs = await request(app.getHttpServer())
        .get('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${morganAdminToken}`)
        .expect(200);
      expect(Array.isArray(adminFailedJobs.body.data)).toBe(true);

      await request(app.getHttpServer())
        .get('/api/demo-org/database-jobs')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      await request(app.getHttpServer())
        .get('/api/demo-org/failed-jobs')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);
    });
  });
});
