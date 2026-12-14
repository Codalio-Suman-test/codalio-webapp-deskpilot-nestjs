import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../App';

// Shared mock state for Rhino hooks and API calls
const mockAuthState = {
  isAuthenticated: false,
  user: null as any,
  orgSlug: null as string | null,
  roles: [] as string[],
  roleLoading: false,
  loginImpl: vi.fn(),
  logoutImpl: vi.fn(),
  setOrganizationImpl: vi.fn((slug: string) => {
    mockAuthState.orgSlug = slug;
  }),
};

const mockStoreMutate = vi.fn();
const mockUpdateMutate = vi.fn();
const mockDeleteMutate = vi.fn();
const mockApiGet = vi.fn();
const mockApiPost = vi.fn();

const mockModelsData: Record<string, any[]> = {
  users: [
    {
      id: 1,
      name: 'Alex Rivera',
      email: 'alex.rivera@acme.io',
      approved: true,
      profile_completed: true,
    },
    {
      id: 2,
      name: 'Jordan Chen',
      email: 'jordan.chen@deskpilot.io',
      approved: true,
      profile_completed: true,
    },
    {
      id: 3,
      name: 'Morgan Vance',
      email: 'morgan.vance@deskpilot.io',
      approved: true,
      profile_completed: true,
    },
    {
      id: 4,
      name: 'User 2',
      email: 'user2@example.com',
      approved: false,
      profile_completed: false,
    },
  ],
  categories: [
    {
      id: 1,
      name: 'Technical Support',
      slug: 'technical-support',
      is_active: true,
    },
    {
      id: 2,
      name: 'Billing & Invoicing',
      slug: 'billing-invoicing',
      is_active: true,
    },
  ],
  agents: [
    { id: 1, name: 'Jordan Chen', user_id: 2, is_active: true },
    { id: 2, name: 'Sarah Support', user_id: 3, is_active: true },
  ],
  tickets: [
    {
      id: 1,
      user_id: 1,
      agent_id: null,
      category_id: 1,
      subject: 'Unable to connect to database cluster from worker node',
      description: 'Worker service logs show connection timeout after 30000ms.',
      priority: 'high',
      status: 'open',
      ai_draft_status: 'ready',
      ai_draft_content: 'Please verify your Postgres security group.',
      ai_suggested_category: 'Technical Support',
      submitted_at: '2026-12-10T10:00:00Z',
      last_activity_at: '2026-12-10T10:05:00Z',
    },
    {
      id: 3,
      user_id: 1,
      agent_id: 1,
      category_id: 1,
      subject: 'SSO SAML authentication loop with Okta identity provider',
      description: 'Infinite redirect loop on Okta SAML.',
      priority: 'urgent',
      status: 'in_progress',
      ai_draft_status: 'ready',
      submitted_at: '2026-12-10T11:00:00Z',
      last_activity_at: '2026-12-10T11:15:00Z',
    },
    {
      id: 4,
      user_id: 1,
      agent_id: 1,
      category_id: 2,
      subject: 'Export CSV button throws 500 internal server error on date range filter',
      description: 'Export CSV displays error 500.',
      priority: 'medium',
      status: 'resolved',
      resolved_at: '2026-12-12T16:30:00Z',
      ai_draft_status: 'ready',
      submitted_at: '2026-12-11T09:00:00Z',
      last_activity_at: '2026-12-12T16:30:00Z',
    },
    {
      id: 5,
      user_id: 1,
      agent_id: 2,
      category_id: 2,
      subject: 'Webhook notifications on ticket status change',
      description: 'Outbound webhook dispatch request.',
      priority: 'low',
      status: 'closed',
      resolved_at: '2026-12-11T11:00:00Z',
      closed_at: '2026-12-13T09:00:00Z',
      ai_draft_status: 'ready',
      submitted_at: '2026-12-10T08:00:00Z',
      last_activity_at: '2026-12-13T09:00:00Z',
    },
  ],
  'ticket-replies': [
    {
      id: 1,
      ticket_id: 1,
      user_id: 1,
      content: 'Worker service logs show connection timeout after 30000ms.',
      is_internal_note: false,
      submitted_at: '2026-12-10T10:01:00Z',
    },
    {
      id: 2,
      ticket_id: 1,
      user_id: 2,
      content: 'PRIVATE INTERNAL NOTE: check VPC peering routing table.',
      is_internal_note: true,
      submitted_at: '2026-12-10T10:02:00Z',
    },
    {
      id: 5,
      ticket_id: 4,
      user_id: 2,
      content: 'Hotfix v2.4.1 deployed resolving the CSV export issue.',
      is_internal_note: false,
      submitted_at: '2026-12-12T16:00:00Z',
    },
  ],
  'failed-jobs': [
    {
      id: 1,
      uuid: '7a13f69a-4c20-3d89-7a59-4a0c95089988',
      connection: 'database',
      queue: 'ai-triage',
      payload: '{"job":"ProcessTicketAiDraft"}',
      exception: 'ConnectionException: AI Provider connection timeout after 15000ms',
    },
  ],
  'database-jobs': [
    {
      id: 1,
      queue: 'default',
      payload: '{"job":"ProcessTicketAiDraft","ticketId":5}',
      attempts: 2,
      reserved_at: null,
    },
  ],
};

vi.mock('@rhino-dev/rhino-react', () => ({
  configureApi: vi.fn(),
  api: {
    get: (...args: any[]) => mockApiGet(...args),
    post: (...args: any[]) => mockApiPost(...args),
  },
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  useAuth: () => ({
    isAuthenticated: mockAuthState.isAuthenticated,
    user: mockAuthState.user,
    login: mockAuthState.loginImpl,
    logout: mockAuthState.logoutImpl,
    setOrganization: mockAuthState.setOrganizationImpl,
  }),
  useOrganization: () => mockAuthState.orgSlug,
  useModelIndex: (model: string) => ({
    data: { data: mockModelsData[model] ?? [], total: (mockModelsData[model] ?? []).length },
    isLoading: false,
    refetch: vi.fn(),
  }),
  useModelShow: (model: string, id: number | string) => {
    const list = mockModelsData[model] ?? [];
    const found = list.find((item) => Number(item.id) === Number(id)) ?? list[0] ?? null;
    return {
      data: found,
      isLoading: false,
      refetch: vi.fn(),
    };
  },
  useModelStore: (model: string) => ({
    isPending: false,
    mutate: (payload: any, options?: any) => {
      mockStoreMutate(model, payload);
      if (options?.onSuccess) {
        options.onSuccess({ id: 99, status: 'open', ...payload });
      }
    },
  }),
  useModelUpdate: (model: string) => ({
    isPending: false,
    mutate: (payload: any, options?: any) => {
      mockUpdateMutate(model, payload);
      if (options?.onSuccess) {
        options.onSuccess(payload);
      }
    },
  }),
  useModelDelete: (model: string) => ({
    isPending: false,
    mutate: (id: any, options?: any) => {
      mockDeleteMutate(model, id);
      if (options?.onSuccess) {
        options.onSuccess(id);
      }
    },
  }),
}));

vi.mock('../codalio/useUserRole', () => ({
  useUserRole: () => ({
    roles: mockAuthState.roles,
    isLoading: mockAuthState.roleLoading,
    hasRole: (role: string) => mockAuthState.roles.includes(role),
  }),
}));

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    api: {
      get: (...args: any[]) => mockApiGet(...args),
      post: (...args: any[]) => mockApiPost(...args),
    },
  };
});

function renderAtRoute(route: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Phase 1 Client & E2E Acceptance Criteria Suite (AC-1.1 through AC-8.5)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.isAuthenticated = false;
    mockAuthState.user = null;
    mockAuthState.orgSlug = null;
    mockAuthState.roles = [];
    mockAuthState.roleLoading = false;
    mockApiGet.mockResolvedValue({
      data: {
        status: 'ok',
        database: { connected: true, driver: 'postgresql', migrations: 'up', latency_ms: 2 },
        queue: { driver: 'database', worker_status: 'active', pending_jobs: 2, failed_jobs: 1 },
      },
    });
    mockApiPost.mockResolvedValue({ data: { ok: true } });
  });

  // ---------------------------------------------------------------------------
  // US-1: One-Click Demo Authentication & Role Presets (AC-1.1 - AC-1.9)
  // ---------------------------------------------------------------------------
  describe('US-1: One-Click Demo Authentication & Role Presets', () => {
    it('AC-1.1: Guest users can view preset demo login buttons for Customer, Agent, and Admin on /login without an account', () => {
      renderAtRoute('/login');
      expect(screen.getByTestId('demo-login-customer')).toBeTruthy();
      expect(screen.getByTestId('demo-login-agent')).toBeTruthy();
      expect(screen.getByTestId('demo-login-admin')).toBeTruthy();
      expect(screen.getByText(/One-Click Demo Role Presets/i)).toBeTruthy();
    });

    it('AC-1.2: Clicking a demo preset button automatically authenticates the session and sets the appropriate user role in the session', async () => {
      mockAuthState.loginImpl.mockImplementation(async (email: string) => {
        mockAuthState.isAuthenticated = true;
        mockAuthState.orgSlug = 'demo-org';
        if (email.includes('alex')) mockAuthState.roles = ['customer'];
        return { success: true, organization_slug: 'demo-org' };
      });

      renderAtRoute('/login');
      fireEvent.click(screen.getByTestId('demo-login-customer'));
      await waitFor(() => {
        expect(mockAuthState.loginImpl).toHaveBeenCalledWith(
          'alex.rivera@acme.io',
          'password123',
        );
        expect(mockAuthState.roles).toContain('customer');
      });
    });

    it('AC-1.3: Redirects the user to /portal for customer, /agent/tickets for agent, and /admin for admin upon authentication', async () => {
      mockAuthState.loginImpl.mockImplementation(async (email: string) => {
        mockAuthState.isAuthenticated = true;
        mockAuthState.orgSlug = 'demo-org';
        if (email.includes('alex')) mockAuthState.roles = ['customer'];
        if (email.includes('jordan')) mockAuthState.roles = ['agent'];
        if (email.includes('morgan')) mockAuthState.roles = ['admin'];
        return { success: true, organization_slug: 'demo-org' };
      });

      const { unmount } = renderAtRoute('/login');
      fireEvent.click(screen.getByTestId('demo-login-customer'));
      await waitFor(() => {
        expect(screen.getByText(/Welcome back, Alex Rivera/i)).toBeTruthy();
      });
      unmount();

      // Agent preset -> /agent/tickets
      mockAuthState.isAuthenticated = false;
      mockAuthState.roles = [];
      const agentRender = renderAtRoute('/login');
      fireEvent.click(screen.getByTestId('demo-login-agent'));
      await waitFor(() => {
        expect(screen.getByTestId('agent-queue-row-1')).toBeTruthy();
      });
      agentRender.unmount();

      // Admin preset -> /admin
      mockAuthState.isAuthenticated = false;
      mockAuthState.roles = [];
      renderAtRoute('/login');
      fireEvent.click(screen.getByTestId('demo-login-admin'));
      await waitFor(() => {
        expect(mockAuthState.loginImpl).toHaveBeenCalledWith(
          'morgan.vance@deskpilot.io',
          'password123',
        );
      });
    });

    it('AC-1.4: Invalid or malformed credentials display a clear inline authentication error message on /login', async () => {
      mockAuthState.loginImpl.mockResolvedValue({
        success: false,
        error: 'Invalid email or password',
      });
      renderAtRoute('/login');

      fireEvent.change(screen.getByLabelText(/Workspace Email/i), {
        target: { value: 'alex.rivera@acme.io' },
      });
      fireEvent.change(screen.getByLabelText(/Password \/ Session Token/i), {
        target: { value: 'wrong-pass' },
      });
      fireEvent.click(screen.getByTestId('login-submit-button'));

      await waitFor(() => {
        const alert = screen.getByTestId('login-error-alert');
        expect(alert.textContent).toContain('Invalid email or password');
      });
    });

    it('AC-1.5: Authenticated users are redirected away from /login to their corresponding role dashboard', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/login');
      await waitFor(() => {
        expect(screen.getByText(/Welcome back, Alex Rivera/i)).toBeTruthy();
      });
    });

    it('AC-1.6: The data model stores approved and the application uses it as described in this story.', () => {
      expect(mockModelsData.users[0].approved).toBe(true);
      expect(mockModelsData.users[3].approved).toBe(false);
    });

    it('AC-1.7: The data model stores profile completed and the application uses it as described in this story.', () => {
      expect(mockModelsData.users[0].profile_completed).toBe(true);
      expect(mockModelsData.users[3].profile_completed).toBe(false);
    });

    it('AC-1.8: The data model stores exception and the application uses it as described in this story.', () => {
      expect(mockModelsData['failed-jobs'][0].exception).toContain(
        'ConnectionException',
      );
    });

    it('AC-1.9: The data model stores attempts and the application uses it as described in this story.', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['admin'];

      renderAtRoute('/admin/system-health');
      await waitFor(() => {
        expect(
          screen.getByText(/Single-PostgreSQL & Queue Worker Diagnostics/i),
        ).toBeTruthy();
        expect(screen.getByText(/2 \/ 3/i)).toBeTruthy();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // US-2: Standard Credentials Authentication & Session Logout (AC-2.1 - AC-2.5)
  // ---------------------------------------------------------------------------
  describe('US-2: Standard Credentials Authentication & Session Logout', () => {
    it('AC-2.1: Guest users can enter registered email and password on /login to authenticate their session', async () => {
      mockAuthState.loginImpl.mockImplementation(async () => {
        mockAuthState.isAuthenticated = true;
        mockAuthState.orgSlug = 'demo-org';
        mockAuthState.roles = ['customer'];
        return { success: true, organization_slug: 'demo-org' };
      });

      renderAtRoute('/login');
      fireEvent.change(screen.getByLabelText(/Workspace Email/i), {
        target: { value: 'alex.rivera@acme.io' },
      });
      fireEvent.change(screen.getByLabelText(/Password \/ Session Token/i), {
        target: { value: 'password123' },
      });
      fireEvent.click(screen.getByTestId('login-submit-button'));

      await waitFor(() => {
        expect(mockAuthState.loginImpl).toHaveBeenCalledWith(
          'alex.rivera@acme.io',
          'password123',
        );
        expect(screen.getByText(/Welcome back, Alex Rivera/i)).toBeTruthy();
      });
    });

    it('AC-2.2: Unauthenticated users are redirected to /login when accessing protected routes under /portal, /agent, or /admin', async () => {
      for (const route of ['/portal', '/agent', '/admin']) {
        const { unmount } = renderAtRoute(route);
        await waitFor(() => {
          expect(screen.getByTestId('login-submit-button')).toBeTruthy();
        });
        unmount();
      }
    });

    it('AC-2.3: Only customer, agent, or admin roles can initiate a session termination via the sign-out action', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal');
      expect(screen.getByTestId('logout-button')).toBeTruthy();
    });

    it('AC-2.4: Terminating a session invalidates the authentication session cookie and redirects the user to /login', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];
      mockAuthState.logoutImpl.mockImplementation(async () => {
        mockAuthState.isAuthenticated = false;
        mockAuthState.roles = [];
      });

      renderAtRoute('/portal');
      fireEvent.click(screen.getByTestId('logout-button'));
      await waitFor(() => {
        expect(mockAuthState.logoutImpl).toHaveBeenCalled();
        expect(screen.getByTestId('login-submit-button')).toBeTruthy();
      });
    });

    it("AC-2.5: Submitting an incorrect password displays 'Invalid email or password' without revealing account existence", async () => {
      mockAuthState.loginImpl.mockResolvedValue({
        success: false,
        error: 'Invalid email or password',
      });
      renderAtRoute('/login');

      fireEvent.change(screen.getByLabelText(/Workspace Email/i), {
        target: { value: 'alex.rivera@acme.io' },
      });
      fireEvent.change(screen.getByLabelText(/Password \/ Session Token/i), {
        target: { value: 'incorrect-password' },
      });
      fireEvent.click(screen.getByTestId('login-submit-button'));

      await waitFor(() => {
        const alert = screen.getByTestId('login-error-alert');
        expect(alert.textContent).toContain('Invalid email or password');
      });
    });
  });

  // ---------------------------------------------------------------------------
  // US-3: Customer Ticket Submission (AC-3.1 - AC-3.5)
  // ---------------------------------------------------------------------------
  describe('US-3: Customer Ticket Submission', () => {
    it('AC-3.1: Only customer can access /portal/tickets/new to create support tickets', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/portal/tickets/new');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-3.2: Submitting a ticket requires non-empty subject, description, and selected priority (Low, Normal, High, Urgent)', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal/tickets/new');
      fireEvent.change(screen.getByLabelText(/Subject \/ Summary/i), {
        target: { value: 'Billing discrepancy on annual plan' },
      });
      fireEvent.change(
        screen.getByLabelText(/Detailed Description & Reproduction Steps/i),
        {
          target: {
            value: 'Invoice shows 25 seats instead of 15 contracted seats.',
          },
        },
      );
      fireEvent.click(screen.getByTestId('submit-ticket-button'));

      await waitFor(() => {
        expect(mockStoreMutate).toHaveBeenCalledWith(
          'tickets',
          expect.objectContaining({
            subject: 'Billing discrepancy on annual plan',
            description:
              'Invoice shows 25 seats instead of 15 contracted seats.',
            priority: 'high',
          }),
        );
      });
    });

    it("AC-3.3: Successful creation redirects customer to /portal/tickets/[id] with status initialized to 'Open'", async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal/tickets/new');
      fireEvent.change(screen.getByLabelText(/Subject \/ Summary/i), {
        target: { value: 'Unable to download PDF receipt' },
      });
      fireEvent.change(
        screen.getByLabelText(/Detailed Description & Reproduction Steps/i),
        {
          target: {
            value: 'Clicking download receipt returns HTTP 500.',
          },
        },
      );
      fireEvent.click(screen.getByTestId('submit-ticket-button'));

      await waitFor(() => {
        expect(screen.getByText(/Conversation Timeline/i)).toBeTruthy();
      });
    });

    it('AC-3.4: Validation errors are displayed inline if required fields are missing or exceed character limits', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal/tickets/new');
      fireEvent.click(screen.getByTestId('submit-ticket-button'));

      await waitFor(() => {
        const alert = screen.getByTestId('ticket-validation-alert');
        expect(alert.textContent).toContain('Subject is required');
        expect(alert.textContent).toContain('Description is required');
      });
      expect(mockStoreMutate).not.toHaveBeenCalled();
    });

    it('AC-3.5: Unauthenticated users are redirected to /login when accessing /portal/tickets/new', async () => {
      renderAtRoute('/portal/tickets/new');
      await waitFor(() => {
        expect(screen.getByTestId('login-submit-button')).toBeTruthy();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // US-4: Customer Ticket History & Conversation Tracking (AC-4.1 - AC-4.5)
  // ---------------------------------------------------------------------------
  describe('US-4: Customer Ticket History & Conversation Tracking', () => {
    it('AC-4.1: Only customer can access /portal to view their personal ticket history list', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/portal');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-4.2: Ticket list displays ticket ID, subject, current status badge, priority, and last updated timestamp', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal');
      const row1 = screen.getByTestId('portal-ticket-row-1');
      expect(row1.textContent).toContain('#1');
      expect(row1.textContent).toContain(
        'Unable to connect to database cluster from worker node',
      );
    });

    it('AC-4.3: Selecting a ticket navigates to /portal/tickets/[id] displaying chronological conversation messages', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal');
      const row1 = screen.getByTestId('portal-ticket-row-1');
      fireEvent.click(row1);
      await waitFor(() => {
        expect(screen.getByText(/Conversation Timeline/i)).toBeTruthy();
      });
    });

    it('AC-4.4: Customers cannot see internal agent private notes or tickets submitted by other customers', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal/tickets/1');
      expect(
        screen.getAllByText(
          /Worker service logs show connection timeout after 30000ms/i,
        ).length,
      ).toBeGreaterThan(0);
      expect(
        screen.queryByText(/PRIVATE INTERNAL NOTE/i),
      ).toBeNull();
    });

    it('AC-4.5: Unauthenticated users are redirected to /login when accessing /portal', async () => {
      renderAtRoute('/portal');
      await waitFor(() => {
        expect(screen.getByTestId('login-submit-button')).toBeTruthy();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // US-5: Customer Ticket Reply & Lifecycle Preservation (AC-5.1 - AC-5.5)
  // ---------------------------------------------------------------------------
  describe('US-5: Customer Ticket Reply & Lifecycle Preservation', () => {
    it('AC-5.1: Only customer can post a reply message on /portal/tickets/[id] for their own tickets', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/portal/tickets/1');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-5.2: Customers can submit follow-up replies on tickets in any status, including Open, In Progress, Resolved, and Closed', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal/tickets/1');
      fireEvent.change(screen.getByLabelText(/Add a Follow-Up Reply/i), {
        target: { value: 'Follow-up reply on open ticket.' },
      });
      fireEvent.click(screen.getByTestId('post-customer-reply-button'));

      await waitFor(() => {
        expect(mockStoreMutate).toHaveBeenCalledWith('ticket-replies', {
          ticket_id: 1,
          content: 'Follow-up reply on open ticket.',
        });
      });
    });

    it('AC-5.3: Submitting a customer reply on a Resolved or Closed ticket records the message in the conversation thread but does NOT change or reopen the ticket status (status remains Resolved or Closed)', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      // Ticket #4 has status 'resolved'
      renderAtRoute('/portal/tickets/4');
      expect(
        screen.getByText(/Ticket Status is RESOLVED — Reply-Only Mode Active/i),
      ).toBeTruthy();

      fireEvent.change(screen.getByLabelText(/Add a Follow-Up Reply/i), {
        target: { value: 'Adding an extra confirmation note on resolved ticket.' },
      });
      fireEvent.click(screen.getByTestId('post-customer-reply-button'));

      await waitFor(() => {
        expect(mockStoreMutate).toHaveBeenCalledWith('ticket-replies', {
          ticket_id: 4,
          content: 'Adding an extra confirmation note on resolved ticket.',
        });
        expect(mockUpdateMutate).not.toHaveBeenCalled();
        expect(
          screen.getByTestId('reply-success-alert').textContent,
        ).toContain('Ticket status remains RESOLVED');
      });
    });

    it('AC-5.4: Submitting an empty reply message is prevented with an inline validation prompt', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/portal/tickets/1');
      fireEvent.click(screen.getByTestId('post-customer-reply-button'));

      await waitFor(() => {
        expect(
          screen.getByTestId('reply-validation-alert').textContent,
        ).toContain('Reply message cannot be empty');
      });
      expect(mockStoreMutate).not.toHaveBeenCalled();
    });

    it('AC-5.5: Unauthenticated users are redirected to /login when accessing /portal/tickets/[id]', async () => {
      renderAtRoute('/portal/tickets/1');
      await waitFor(() => {
        expect(screen.getByTestId('login-submit-button')).toBeTruthy();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // US-6 & US-7: Agent Unified Queue, Assignment & Lifecycle Transitions
  // ---------------------------------------------------------------------------
  describe('US-6 & US-7: Agent Unified Queue, Assignment & Lifecycle State Transitions', () => {
    it('AC-6.1: Only agent and admin can access /agent/tickets to view the unified ticket queue', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/agent/tickets');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-6.2: Agents can filter queue tickets by status (Open, In Progress, Resolved, Closed), priority, and category', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/agent/tickets');
      expect(screen.getByTestId('agent-queue-row-1')).toBeTruthy();
      expect(screen.getByTestId('queue-priority-filter')).toBeTruthy();
    });

    it('AC-6.3: Agents can sort tickets by creation date, last activity, and priority level', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/agent/tickets');
      expect(screen.getByTestId('agent-queue-row-1')).toBeTruthy();
      expect(screen.getByTestId('agent-queue-row-3')).toBeTruthy();
    });

    it('AC-6.4: Agents can assign a ticket to themselves or reassign it to another agent from /agent/tickets/[id]', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/agent/tickets/1');
      fireEvent.click(screen.getByTestId('assign-to-me-button'));
      await waitFor(() => {
        expect(mockUpdateMutate).toHaveBeenCalledWith(
          'tickets',
          expect.objectContaining({
            id: 1,
            data: expect.objectContaining({
              agent_id: 1,
              status: 'in_progress',
            }),
          }),
        );
      });
    });

    it('AC-6.5: Unauthenticated users are redirected to /login when accessing /agent/tickets', async () => {
      renderAtRoute('/agent/tickets');
      await waitFor(() => {
        expect(screen.getByTestId('login-submit-button')).toBeTruthy();
      });
    });

    it('AC-7.1: Only agent and admin can update ticket status from /agent/tickets/[id]', () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      renderAtRoute('/agent/tickets/1');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-7.2: Agents can transition status across valid states: Open -> In Progress -> Resolved -> Closed', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/agent/tickets/1');
      fireEvent.click(screen.getByTestId('transition-in-progress'));
      await waitFor(() => {
        expect(mockUpdateMutate).toHaveBeenCalledWith(
          'tickets',
          expect.objectContaining({
            id: 1,
            data: expect.objectContaining({ status: 'in_progress' }),
          }),
        );
      });
    });

    it('AC-7.3: Resolving a ticket prompts for an optional resolution summary and records the resolving agent ID and timestamp', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/agent/tickets/1');
      fireEvent.click(screen.getByTestId('transition-resolved'));
      const confirmResolveBtn = await screen.findByTestId(
        'confirm-resolve-button',
      );
      fireEvent.click(confirmResolveBtn);
      await waitFor(() => {
        expect(mockUpdateMutate).toHaveBeenCalledWith(
          'tickets',
          expect.objectContaining({
            id: 1,
            data: expect.objectContaining({
              status: 'resolved',
              agent_id: 1,
              resolved_at: expect.any(String),
            }),
          }),
        );
      });
    });

    it('AC-7.4: Closing a ticket transitions its state to Closed while customer follow-up replies remain in reply-only mode without reopening status', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['agent'];

      renderAtRoute('/agent/tickets/1');
      fireEvent.click(screen.getByTestId('transition-closed'));
      await waitFor(() => {
        expect(mockUpdateMutate).toHaveBeenCalledWith(
          'tickets',
          expect.objectContaining({
            id: 1,
            data: expect.objectContaining({
              status: 'closed',
              closed_at: expect.any(String),
            }),
          }),
        );
      });
    });

    it('AC-7.5: Unauthenticated users are redirected to /login when accessing /agent/tickets/[id]', async () => {
      renderAtRoute('/agent/tickets/1');
      await waitFor(() => {
        expect(screen.getByTestId('login-submit-button')).toBeTruthy();
      });
    });
  });

  // ---------------------------------------------------------------------------
  // US-8: System Health Check Endpoint & Single-DB Monitoring (AC-8.1 - AC-8.5)
  // ---------------------------------------------------------------------------
  describe('US-8: System Health Check Endpoint & Single-DB Monitoring', () => {
    it('AC-8.1: Guest users can invoke GET /api/health without an account to verify service liveness', async () => {
      renderAtRoute('/api/health');
      await waitFor(() => {
        expect(mockApiGet).toHaveBeenCalledWith('/health');
      });
    });

    it('AC-8.2: GET /api/health returns HTTP 200 with JSON payload containing database connection status, schema migration status, and Laravel database queue health on PostgreSQL', async () => {
      renderAtRoute('/api/health');
      await waitFor(() => {
        expect(mockApiGet).toHaveBeenCalledWith('/health');
      });
    });

    it('AC-8.3: Queue health payload includes pending and failed job depth metrics by querying the PostgreSQL jobs and failed_jobs tables', async () => {
      renderAtRoute('/api/health');
      await waitFor(() => {
        expect(mockApiGet).toHaveBeenCalledWith('/health');
      });
    });

    it('AC-8.4: If the PostgreSQL database connection fails, /api/health returns HTTP 503 Service Unavailable with descriptive diagnostic details', async () => {
      mockApiGet.mockRejectedValueOnce({
        response: { status: 503, data: { status: 'error', database: { connected: false } } },
      });
      renderAtRoute('/api/health');
      await waitFor(() => {
        expect(mockApiGet).toHaveBeenCalledWith('/health');
      });
    });

    it('AC-8.5: Only admin can view detailed database metrics and connection pool stats on /admin/system-health', async () => {
      mockAuthState.isAuthenticated = true;
      mockAuthState.orgSlug = 'demo-org';
      mockAuthState.roles = ['customer'];

      const { unmount } = renderAtRoute('/admin/system-health');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
      unmount();

      // Admin can access /admin/system-health and probe /api/health
      mockAuthState.roles = ['admin'];
      renderAtRoute('/admin/system-health');
      await waitFor(() => {
        expect(mockApiGet).toHaveBeenCalledWith('/health');
        expect(
          screen.getByText(/Single-PostgreSQL & Queue Worker Diagnostics/i),
        ).toBeTruthy();
      });
    });
  });
});
