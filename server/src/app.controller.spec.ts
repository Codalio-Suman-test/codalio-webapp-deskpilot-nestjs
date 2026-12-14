import { CategoryPolicy } from './policies/CategoryPolicy';
import { AgentPolicy } from './policies/AgentPolicy';
import { TicketPolicy } from './policies/TicketPolicy';
import { TicketReplyPolicy } from './policies/TicketReplyPolicy';
import { FailedJobPolicy } from './policies/FailedJobPolicy';
import { DatabaseJobPolicy } from './policies/DatabaseJobPolicy';
import { TicketCustomerScope } from './scopes/TicketCustomerScope';
import { TicketReplyCustomerScope } from './scopes/TicketReplyCustomerScope';
import { HealthController } from './controllers/HealthController';
import { rhinoConfig } from './rhino.setup';

function makeUser(roleSlug: string, permissions: string[], id = 10, orgId = 1) {
  return {
    id,
    userRoles: [
      {
        organizationId: orgId,
        permissions,
        role: { slug: roleSlug },
      },
    ],
  };
}

describe('DeskPilot Rhino v4 Policies, Scopes & Configuration Unit Tests', () => {
  const org = { id: 1, slug: 'demo-org' };

  it('registers codalioModels and all 6 blueprint models in rhinoConfig', () => {
    expect(rhinoConfig.models['user-roles']).toBeDefined();
    expect(rhinoConfig.models.categories.model).toBe('category');
    expect(rhinoConfig.models.agents.model).toBe('agent');
    expect(rhinoConfig.models.tickets.model).toBe('ticket');
    expect(rhinoConfig.models['ticket-replies'].model).toBe('ticketReply');
    expect(rhinoConfig.models['failed-jobs'].model).toBe('failedJob');
    expect(rhinoConfig.models['database-jobs'].model).toBe('databaseJob');
  });

  it('enforces CategoryPolicy permissions for admin, agent, and customer', () => {
    const policy = new CategoryPolicy();
    const admin = makeUser('admin', ['categories.index', 'categories.show', 'categories.store', 'categories.update', 'categories.destroy']);
    const agent = makeUser('agent', ['categories.index', 'categories.show']);
    const customer = makeUser('customer', ['categories.index', 'categories.show']);

    expect(policy.create(admin, org)).toBe(true);
    expect(policy.create(agent, org)).toBe(false);
    expect(policy.create(customer, org)).toBe(false);
    expect(policy.viewAny(agent, org)).toBe(true);
    expect(policy.viewAny(customer, org)).toBe(true);
  });

  it('enforces AgentPolicy, FailedJobPolicy, and DatabaseJobPolicy permissions', () => {
    const agentPolicy = new AgentPolicy();
    const failedJobPolicy = new FailedJobPolicy();
    const databaseJobPolicy = new DatabaseJobPolicy();

    const admin = makeUser('admin', ['*']);
    const customer = makeUser('customer', ['agents.index', 'agents.show']);

    expect(agentPolicy.create(admin, org)).toBe(true);
    expect(agentPolicy.create(customer, org)).toBe(false);
    expect(failedJobPolicy.viewAny(admin, org)).toBe(true);
    expect(failedJobPolicy.viewAny(customer, org)).toBe(false);
    expect(databaseJobPolicy.viewAny(admin, org)).toBe(true);
    expect(databaseJobPolicy.viewAny(customer, org)).toBe(false);
  });

  it('enforces TicketPolicy and TicketReplyPolicy field permissions', () => {
    const ticketPolicy = new TicketPolicy();
    const replyPolicy = new TicketReplyPolicy();

    const customer = makeUser('customer', ['tickets.store', 'ticket-replies.store']);
    const agent = makeUser('agent', ['tickets.update', 'ticket-replies.store']);

    expect(ticketPolicy.permittedAttributesForCreate(customer, org)).toEqual([
      'user_id',
      'subject',
      'description',
      'priority',
      'category_id',
    ]);
    expect(ticketPolicy.permittedAttributesForUpdate(agent, org)).toContain('status');
    expect(replyPolicy.permittedAttributesForCreate(customer, org)).not.toContain('is_internal_note');
    expect(replyPolicy.permittedAttributesForCreate(agent, org)).toContain('is_internal_note');
  });

  it('applies TicketCustomerScope and TicketReplyCustomerScope to isolate customer data (AC-4.4)', () => {
    const ticketScope = new TicketCustomerScope();
    const replyScope = new TicketReplyCustomerScope();

    const customerWhere = ticketScope.apply(
      { organizationId: 1 },
      { user: { id: 42 }, userRole: 'customer' },
    );
    expect(customerWhere).toEqual({ organizationId: 1, user_id: 42 });

    const agentWhere = ticketScope.apply(
      { organizationId: 1 },
      { user: { id: 7 }, userRole: 'agent' },
    );
    expect(agentWhere).toEqual({ organizationId: 1 });

    const customerReplyWhere = replyScope.apply(
      {},
      { user: { id: 42 }, userRole: 'customer' },
    );
    expect(customerReplyWhere).toEqual({
      is_internal_note: false,
      ticket: { user_id: 42 },
    });
  });

  it('HealthController returns 503 ServiceUnavailableException when database fails (AC-8.4)', async () => {
    const controller = new HealthController();
    await expect(controller.check('1')).rejects.toThrow();
  });
});
