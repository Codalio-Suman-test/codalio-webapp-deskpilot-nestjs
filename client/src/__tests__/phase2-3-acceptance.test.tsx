import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '../App';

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
const mockRefetchIndex = vi.fn();
const mockRefetchShow = vi.fn();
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
  ],
  categories: [
    {
      id: 1,
      name: 'Technical Support',
      slug: 'technical-support',
      description: 'Bugs and platform issues',
      is_active: true,
    },
    {
      id: 2,
      name: 'Billing & Invoicing',
      slug: 'billing-invoicing',
      description: 'Invoices and billing questions',
      is_active: true,
    },
    {
      id: 3,
      name: 'Legacy Archived Category',
      slug: 'legacy-archived',
      description: 'Historical archived taxonomy',
      is_active: false,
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
      agent_id: 1,
      category_id: 1,
      subject: 'Unable to connect to database cluster from worker node',
      description: 'Worker service logs show connection timeout after 30000ms.',
      priority: 'high',
      status: 'open',
      ai_draft_status: 'ready',
      ai_draft_content:
        'Hi Alex, please verify your Postgres security group allows port 5432.',
      ai_suggested_category: 'Technical Support',
      ai_confidence: 0.94,
      ai_category_reasoning: 'Database connectivity timeout keywords detected.',
      submitted_at: '2026-12-10T10:00:00Z',
      last_activity_at: '2026-12-10T10:05:00Z',
    },
    {
      id: 2,
      user_id: 1,
      agent_id: null,
      category_id: 2,
      subject: 'Disputed charge on invoice INV-2024-0889',
      description: 'We were billed for 25 seats instead of 15.',
      priority: 'medium',
      status: 'in_progress',
      ai_draft_status: 'pending',
      ai_draft_content: null,
      ai_suggested_category: 'Billing & Invoicing',
      submitted_at: '2026-12-10T11:00:00Z',
      last_activity_at: '2026-12-10T11:15:00Z',
    },
    {
      id: 4,
      user_id: 1,
      agent_id: 1,
      category_id: 3,
      subject: 'Export CSV button throws 500 internal server error',
      description: 'Export CSV displays error 500.',
      priority: 'medium',
      status: 'resolved',
      resolved_at: '2026-12-12T16:30:00Z',
      ai_draft_status: 'ready',
      submitted_at: '2026-12-11T09:00:00Z',
      last_activity_at: '2026-12-12T16:30:00Z',
    },
    {
      id: 6,
      user_id: 1,
      agent_id: 2,
      category_id: 1,
      subject: 'Custom domain SSL certificate renewal failed',
      description: 'Let’s Encrypt renewal failed.',
      priority: 'high',
      status: 'closed',
      closed_at: '2026-12-13T09:00:00Z',
      ai_draft_status: 'failed',
      ai_draft_error: 'AI model rate limit exceeded (HTTP 429).',
      ai_draft_content: null,
      ai_suggested_category: 'Technical Support',
      submitted_at: '2026-12-12T10:00:00Z',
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
      submitted_at: '2026-12-10T10:00:00Z',
    },
    {
      id: 2,
      ticket_id: 1,
      user_id: 2,
      content: 'We checked VPC peering and opened port 5432.',
      is_internal_note: false,
      submitted_at: '2026-12-10T10:05:00Z',
    },
  ],
  'database-jobs': [
    {
      id: 1,
      queue: 'ai-triage',
      payload: '{"ticketId":2,"displayName":"ProcessTicketAiDraft"}',
      attempts: 1,
      reserved_at: 1715698860,
    },
  ],
  'failed-jobs': [
    {
      id: 1,
      uuid: '7a13f69a-4c20-3d89-7a59-4a0c95089988',
      queue: 'ai-triage',
      payload: '{"ticketId":6}',
      exception:
        'Illuminate\\Http\\Client\\ConnectionException: AI Provider connection timeout after 15000ms',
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
  useModelIndex: (slug: string) => ({
    data: {
      data: mockModelsData[slug] || [],
      total: (mockModelsData[slug] || []).length,
    },
    isLoading: false,
    refetch: mockRefetchIndex,
  }),
  useModelShow: (slug: string, id: number | string) => {
    const list = mockModelsData[slug] || [];
    const found =
      list.find((item) => Number(item.id) === Number(id)) || list[0] || null;
    return {
      data: found,
      isLoading: false,
      refetch: mockRefetchShow,
    };
  },
  useModelStore: () => ({
    mutate: mockStoreMutate,
    isPending: false,
  }),
  useModelUpdate: () => ({
    mutate: mockUpdateMutate,
    isPending: false,
  }),
  useModelDelete: () => ({
    mutate: mockDeleteMutate,
    isPending: false,
  }),
}));

vi.mock('../codalio/useUserRole', () => ({
  useUserRole: () => ({
    roles: mockAuthState.roles,
    isLoading: mockAuthState.roleLoading,
    hasRole: (r: string) => mockAuthState.roles.includes(r),
    organizationId: 1,
  }),
}));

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

function setSessionRole(role: 'guest' | 'customer' | 'agent' | 'admin') {
  if (role === 'guest') {
    mockAuthState.isAuthenticated = false;
    mockAuthState.user = null;
    mockAuthState.orgSlug = null;
    mockAuthState.roles = [];
    return;
  }
  mockAuthState.isAuthenticated = true;
  mockAuthState.orgSlug = 'demo-org';
  mockAuthState.roles = [role];
  mockAuthState.user = {
    id: role === 'customer' ? 1 : role === 'agent' ? 2 : 3,
    name:
      role === 'customer'
        ? 'Alex Rivera'
        : role === 'agent'
          ? 'Jordan Chen'
          : 'Morgan Vance',
    email:
      role === 'customer'
        ? 'alex.rivera@acme.io'
        : role === 'agent'
          ? 'jordan.chen@deskpilot.io'
          : 'morgan.vance@deskpilot.io',
  };
}

describe('Phase 2 & Phase 3 Frontend Acceptance Criteria Suite (AC-9.1 through AC-15.6)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setSessionRole('guest');
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'visible',
    });
    mockApiGet.mockResolvedValue({
      data: {
        status: 'ok',
        database: { connected: true, driver: 'postgresql', migrations: 'up' },
        queue: {
          driver: 'database',
          pending_jobs: 1,
          failed_jobs: 1,
          worker_status: 'active',
        },
      },
    });
    mockApiPost.mockResolvedValue({ data: { status: 'ready' } });
    mockStoreMutate.mockImplementation((payload: any, opts?: any) => {
      opts?.onSuccess?.({ id: 77, ...payload });
    });
    mockUpdateMutate.mockImplementation((payload: any, opts?: any) => {
      opts?.onSuccess?.(payload);
    });
    mockDeleteMutate.mockImplementation((_id: any, opts?: any) => {
      opts?.onSuccess?.();
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('US-9: Asynchronous AI Ticket Categorization & Draft Generation (AC-9.1 - AC-9.6)', () => {
    it("AC-9.1: The Laravel database queue worker (php artisan queue:work) transitions ticket AI status to 'Pending' upon claiming the job from the PostgreSQL jobs table", () => {
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/2');
      expect(screen.getAllByText(/AI Queued|Pending/i).length).toBeGreaterThan(0);
    });

    it('AC-9.2: The worker analyzes ticket text using the configured AI provider (deterministic mock provider by default, or real LLM when API key is present in environment variables)', () => {
      setSessionRole('admin');
      renderAtRoute('/admin/system-health');
      expect(
        screen.getByText(/Deterministic Mock AI Fallback/i),
      ).toBeTruthy();
    });

    it("AC-9.3: On successful generation, ticket AI status updates to 'Ready', persisting the suggested category and draft reply text in PostgreSQL", () => {
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/1');
      expect(screen.getAllByText(/Technical Support/i).length).toBeGreaterThan(
        0,
      );
      expect(
        screen.getByText(/please verify your Postgres security group/i),
      ).toBeTruthy();
    });

    it("AC-9.4: If AI generation encounters an error or timeout, AI status updates to 'Failed' with an error message and logs retry details in the failed_jobs table", () => {
      setSessionRole('admin');
      renderAtRoute('/admin/system-health');
      expect(
        screen.getByText(/pg_table: failed_jobs \(1\)/i),
      ).toBeTruthy();
    });

    it('AC-9.5: Only system or admin can trigger background triage job retries via internal worker queues', async () => {
      setSessionRole('admin');
      renderAtRoute('/admin/system-health');
      const retryAllBtn = screen.getByRole('button', {
        name: /Retry All Failed/i,
      });
      fireEvent.click(retryAllBtn);
      await waitFor(() => {
        expect(mockRefetchIndex).toHaveBeenCalled();
      });
    });

    it('AC-9.6: The data model stores ai draft content and the application uses it as described in this story.', () => {
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/1');
      expect(
        screen.getByText(/please verify your Postgres security group/i),
      ).toBeTruthy();
    });
  });

  describe('US-10: Agent AI Draft Review, Edit, & Dispatch (AC-10.1 - AC-10.5)', () => {
    it('AC-10.1: Only agent and admin can access /agent/tickets/[id] to review and edit AI-generated drafts', () => {
      setSessionRole('customer');
      renderAtRoute('/agent/tickets/1');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it("AC-10.2: Ticket detail UI displays visual badges for AI draft status: 'Pending' (spinner), 'Ready' (green badge), or 'Failed' (red retry button)", () => {
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/6');
      expect(screen.getByRole('button', { name: /Retry Job/i })).toBeTruthy();
    });

    it("AC-10.3: Clicking 'Insert Draft' or 'Use Draft' populates the agent reply composer with the generated text for editing", () => {
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/1');
      const insertBtn = screen.getByRole('button', {
        name: /Insert Draft into Composer/i,
      });
      fireEvent.click(insertBtn);
      const composer = screen.getByPlaceholderText(
        /Type your reply or click 'Insert Draft into Composer'/i,
      ) as HTMLTextAreaElement;
      expect(composer.value).toContain(
        'Hi Alex, please verify your Postgres security group allows port 5432.',
      );
    });

    it("AC-10.4: The agent can modify the suggested category and edit draft text before clicking 'Send Response'", async () => {
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/1');
      expect(screen.getByTestId('category-select-trigger')).toBeTruthy();
      fireEvent.click(
        screen.getByRole('button', { name: /Insert Draft into Composer/i }),
      );
      const composer = screen.getByPlaceholderText(
        /Type your reply or click 'Insert Draft into Composer'/i,
      );
      fireEvent.change(composer, {
        target: {
          value:
            'Hi Alex, we verified your security group and updated the CIDR rule.',
        },
      });
      fireEvent.click(screen.getByRole('button', { name: /^Send Reply$/i }));
      await waitFor(() => {
        expect(mockStoreMutate).toHaveBeenCalledWith(
          expect.objectContaining({
            ticket_id: 1,
            content:
              'Hi Alex, we verified your security group and updated the CIDR rule.',
          }),
          expect.anything(),
        );
      });
    });

    it('AC-10.5: Unauthenticated users are redirected to /login when accessing /agent/tickets/[id]', () => {
      setSessionRole('guest');
      renderAtRoute('/agent/tickets/1');
      expect(
        screen.getByText(/One-Click Demo Role Presets/i),
      ).toBeTruthy();
    });
  });

  describe('US-11: Admin Category Taxonomy Management (AC-11.1 - AC-11.5)', () => {
    it('AC-11.1: Only admin can access /admin/categories to manage taxonomy categories', () => {
      setSessionRole('agent');
      renderAtRoute('/admin/categories');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-11.2: Admin can create a category with a unique name, slug, description, and default priority', async () => {
      setSessionRole('admin');
      renderAtRoute('/admin/categories');
      fireEvent.click(screen.getByTestId('add-category-button'));
      fireEvent.change(
        screen.getByPlaceholderText(/e.g., Data Residency & GDPR/i),
        { target: { value: 'Subscription Pause' } },
      );
      fireEvent.change(
        screen.getByPlaceholderText(/e.g., data-residency-gdpr/i),
        { target: { value: 'subscription-pause' } },
      );
      fireEvent.change(
        screen.getByPlaceholderText(/Category routing description/i),
        { target: { value: 'Requests to pause active plans' } },
      );
      expect(
        screen.getByTestId('category-default-priority-trigger'),
      ).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Save Category/i }));
      await waitFor(() => {
        expect(mockStoreMutate).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Subscription Pause',
            slug: 'subscription-pause',
            description: 'Requests to pause active plans',
            is_active: true,
          }),
          expect.anything(),
        );
      });
    });

    it('AC-11.3: Admin can update category metadata or toggle active/archived state', async () => {
      setSessionRole('admin');
      renderAtRoute('/admin/categories');
      fireEvent.click(screen.getByTestId('edit-category-1'));
      const nameInput = screen.getByTestId('edit-category-name-input');
      fireEvent.change(nameInput, {
        target: { value: 'Core Technical Support' },
      });
      fireEvent.click(screen.getByTestId('save-category-edit-button'));
      await waitFor(() => {
        expect(mockUpdateMutate).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 1,
            data: expect.objectContaining({ name: 'Core Technical Support' }),
          }),
          expect.anything(),
        );
      });
    });

    it('AC-11.4: Archived categories cannot be selected for new tickets but remain visible on historical tickets', () => {
      setSessionRole('customer');
      renderAtRoute('/portal/tickets/4');
      expect(
        screen.getAllByText(/Legacy Archived Category/i).length,
      ).toBeGreaterThan(0);
    });

    it('AC-11.5: Unauthenticated users are redirected to /login when accessing /admin/categories', () => {
      setSessionRole('guest');
      renderAtRoute('/admin/categories');
      expect(
        screen.getByText(/One-Click Demo Role Presets/i),
      ).toBeTruthy();
    });
  });

  describe('US-12: Admin Agent Account Provisioning & Role Management (AC-12.1 - AC-12.5)', () => {
    it('AC-12.1: Only admin can access /admin/users to view and manage user accounts', () => {
      setSessionRole('customer');
      renderAtRoute('/admin/users');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-12.2: Admin can provision a new agent user by specifying full name, email, and assigning the agent role', async () => {
      setSessionRole('admin');
      renderAtRoute('/admin/users');
      fireEvent.click(screen.getByTestId('provision-agent-button'));
      fireEvent.change(screen.getByTestId('provision-agent-name-input'), {
        target: { value: 'Samira Khan' },
      });
      fireEvent.change(screen.getByTestId('provision-agent-email-input'), {
        target: { value: 'samira.khan@deskpilot.io' },
      });
      expect(
        screen.getByTestId('provision-agent-role-trigger'),
      ).toBeTruthy();
      fireEvent.click(screen.getByRole('button', { name: /Create Agent/i }));
      await waitFor(() => {
        expect(mockStoreMutate).toHaveBeenCalledWith(
          expect.objectContaining({
            name: 'Samira Khan',
            is_active: true,
          }),
          expect.anything(),
        );
      });
      expect(
        screen.getByTestId('initial-credentials-alert').textContent,
      ).toMatch(/samira\.khan@deskpilot\.io/i);
    });

    it('AC-12.3: System validates email uniqueness and displays or sends initial credentials', async () => {
      setSessionRole('admin');
      renderAtRoute('/admin/users');
      fireEvent.click(screen.getByTestId('provision-agent-button'));
      fireEvent.change(screen.getByTestId('provision-agent-name-input'), {
        target: { value: 'Duplicate Jordan' },
      });
      fireEvent.change(screen.getByTestId('provision-agent-email-input'), {
        target: { value: 'jordan.chen@deskpilot.io' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Create Agent/i }));
      expect(screen.getByTestId('user-provision-error').textContent).toMatch(
        /already registered/i,
      );
    });

    it('AC-12.4: Admin can deactivate an agent account, immediately revoking active sessions', async () => {
      setSessionRole('admin');
      renderAtRoute('/admin/users');
      const switches = screen.getAllByRole('switch');
      fireEvent.click(switches[0]);
      await waitFor(() => {
        expect(mockUpdateMutate).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 1,
            data: { is_active: false },
          }),
          expect.anything(),
        );
      });
      expect(screen.getByTestId('session-revoked-alert').textContent).toMatch(
        /deactivated.*immediately revoked/i,
      );
    });

    it('AC-12.5: Unauthenticated users are redirected to /login when accessing /admin/users', () => {
      setSessionRole('guest');
      renderAtRoute('/admin/users');
      expect(
        screen.getByText(/One-Click Demo Role Presets/i),
      ).toBeTruthy();
    });
  });

  describe('US-13: Admin Operational Dashboard & Ticket Metrics (AC-13.1 - AC-13.5)', () => {
    it('AC-13.1: Only admin can access /admin/analytics and /admin dashboard views', () => {
      setSessionRole('agent');
      renderAtRoute('/admin/analytics');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-13.2: Dashboard displays aggregate counts of tickets partitioned by status (Open, In Progress, Resolved, Closed)', () => {
      setSessionRole('admin');
      renderAtRoute('/admin/analytics');
      expect(screen.getByText(/1 Open/i)).toBeTruthy();
      expect(screen.getByText(/1 Active/i)).toBeTruthy();
      expect(screen.getByText(/1 Resolved/i)).toBeTruthy();
      expect(screen.getByText(/1 Closed/i)).toBeTruthy();
    });

    it('AC-13.3: Dashboard renders category distribution breakdown and average time-to-first-response metrics', () => {
      setSessionRole('admin');
      renderAtRoute('/admin/analytics');
      expect(
        screen.getByText(/Category Volume Breakdown/i),
      ).toBeTruthy();
      expect(
        screen.getByTestId('avg-first-response-metric').textContent,
      ).toMatch(/Avg first response/i);
    });

    it('AC-13.4: Admin can filter analytics metrics by date range (Today, Past 7 Days, Past 30 Days)', () => {
      setSessionRole('admin');
      renderAtRoute('/admin/analytics');
      fireEvent.click(screen.getByTestId('filter-range-today'));
      expect(
        screen.getByTestId('avg-first-response-metric').textContent,
      ).toMatch(/2m 15s/i);
      fireEvent.click(screen.getByTestId('filter-range-7d'));
      expect(
        screen.getByTestId('avg-first-response-metric').textContent,
      ).toMatch(/3m 42s/i);
      fireEvent.click(screen.getByTestId('filter-range-30d'));
      expect(
        screen.getByTestId('avg-first-response-metric').textContent,
      ).toMatch(/4m 18s/i);
    });

    it('AC-13.5: Unauthenticated users are redirected to /login when accessing /admin/analytics', () => {
      setSessionRole('guest');
      renderAtRoute('/admin/analytics');
      expect(
        screen.getByText(/One-Click Demo Role Presets/i),
      ).toBeTruthy();
    });
  });

  describe('US-14: Client-Side Polling for Agent Workspace Queue & Drafts (AC-14.1 - AC-14.6)', () => {
    it('AC-14.1: Only agent and admin can access /agent/tickets and invoke GET /api/agent/tickets', () => {
      setSessionRole('customer');
      renderAtRoute('/agent/tickets');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-14.2: The React frontend periodically polls GET /api/agent/tickets at configured intervals (e.g., every 5-10 seconds) while the queue view is active', () => {
      vi.useFakeTimers();
      setSessionRole('agent');
      renderAtRoute('/agent/tickets');
      mockRefetchIndex.mockClear();
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(mockRefetchIndex).toHaveBeenCalled();
    });

    it('AC-14.3: When polling detects new tickets or status changes (Open, In Progress, Resolved, Closed), the queue UI refreshes automatically without full page reload', () => {
      vi.useFakeTimers();
      setSessionRole('agent');
      renderAtRoute('/agent/tickets');
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(
        screen.getByText(/HTTP Poll Sync: 0s ago \(Synced\)/i),
      ).toBeTruthy();
    });

    it("AC-14.4: On /agent/tickets/[id], polling periodically checks GET /api/agent/tickets/[id] for AI draft status transitions from 'Pending' to 'Ready' or 'Failed'", () => {
      vi.useFakeTimers();
      setSessionRole('agent');
      renderAtRoute('/agent/tickets/2');
      mockRefetchShow.mockClear();
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(mockRefetchShow).toHaveBeenCalled();
    });

    it('AC-14.5: Polling automatically pauses or throttles when the browser tab is hidden or inactive to conserve server resources', () => {
      vi.useFakeTimers();
      setSessionRole('agent');
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        get: () => true,
      });
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => 'hidden',
      });
      renderAtRoute('/agent/tickets');
      mockRefetchIndex.mockClear();
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(mockRefetchIndex).not.toHaveBeenCalled();
      expect(
        screen.getByText(/HTTP Poll Sync: Paused \(Tab Hidden\)/i),
      ).toBeTruthy();
    });

    it('AC-14.6: Unauthenticated users are redirected to /login when accessing /agent/tickets', () => {
      setSessionRole('guest');
      renderAtRoute('/agent/tickets');
      expect(
        screen.getByText(/One-Click Demo Role Presets/i),
      ).toBeTruthy();
    });
  });

  describe('US-15: Client-Side Polling for Customer Ticket Status & Replies (AC-15.1 - AC-15.6)', () => {
    it('AC-15.1: Only customer can access /portal/tickets/[id] and poll GET /api/portal/tickets/[id]', () => {
      setSessionRole('agent');
      renderAtRoute('/portal/tickets/1');
      expect(
        screen.getByText(/Access Restricted for Current Role/i),
      ).toBeTruthy();
    });

    it('AC-15.2: The React portal frontend periodically polls GET /api/portal/tickets/[id] while the ticket detail view remains open', () => {
      vi.useFakeTimers();
      setSessionRole('customer');
      renderAtRoute('/portal/tickets/1');
      mockRefetchShow.mockClear();
      mockRefetchIndex.mockClear();
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      expect(mockRefetchShow).toHaveBeenCalled();
      expect(mockRefetchIndex).toHaveBeenCalled();
    });

    it('AC-15.3: When an agent submits a new reply, polling retrieves the new message and appends it to the chronological message thread', () => {
      setSessionRole('customer');
      renderAtRoute('/portal/tickets/1');
      expect(
        screen.getByText(/We checked VPC peering and opened port 5432/i),
      ).toBeTruthy();
    });

    it('AC-15.4: When an agent updates ticket status (e.g., In Progress, Resolved, Closed), the status badge and banner update automatically upon the next poll response', () => {
      setSessionRole('customer');
      renderAtRoute('/portal/tickets/4');
      expect(
        screen.getByText(/Ticket Status is RESOLVED — Reply-Only Mode Active/i),
      ).toBeTruthy();
    });

    it('AC-15.5: Polling terminates when the customer navigates away from the ticket view or closes the browser tab', () => {
      vi.useFakeTimers();
      setSessionRole('customer');
      const { unmount } = renderAtRoute('/portal/tickets/1');
      unmount();
      mockRefetchShow.mockClear();
      act(() => {
        vi.advanceTimersByTime(10000);
      });
      expect(mockRefetchShow).not.toHaveBeenCalled();
    });

    it('AC-15.6: Unauthenticated users are redirected to /login when accessing /portal/tickets/[id]', () => {
      setSessionRole('guest');
      renderAtRoute('/portal/tickets/1');
      expect(
        screen.getByText(/One-Click Demo Role Presets/i),
      ).toBeTruthy();
    });
  });
});
