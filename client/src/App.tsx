import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth, useOrganization } from '@rhino-dev/rhino-react';
import { useUserRole } from './codalio/useUserRole';
import Layout from './components/Layout';
import Login from './pages/Login';
import CustomerPortal from './pages/CustomerPortal';
import Landing from './pages/Landing';
import CustomerTickets from './pages/CustomerTickets';
import CustomerNewTicket from './pages/CustomerNewTicket';
import CustomerTicketDetail from './pages/CustomerTicketDetail';
import AgentTicketQueue from './pages/AgentTicketQueue';
import AgentTicketDetail from './pages/AgentTicketDetail';
import AgentWorkspace from './pages/AgentWorkspace';
import AdminOverview from './pages/AdminOverview';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminCategories from './pages/AdminCategories';
import AdminUsers from './pages/AdminUsers';
import AdminSystemHealth from './pages/AdminSystemHealth';
import ApiHealthMonitor from './pages/ApiHealthMonitor';
import ApiEventsStream from './pages/ApiEventsStream';
import ApiExplorer from './pages/ApiExplorer';
import ApiTicketsEndpoint from './pages/ApiTicketsEndpoint';

function RequireAuth({
  children,
  allowedRoles,
}: {
  children: React.ReactElement;
  allowedRoles?: string[];
}) {
  const { isAuthenticated, setOrganization } = useAuth();
  const orgSlug = useOrganization();
  const { roles, isLoading, hasRole } = useUserRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && !orgSlug) {
      setOrganization('demo-org');
    }
  }, [isAuthenticated, orgSlug, setOrganization]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!orgSlug) {
    return (
      <div className="p-6 text-sm text-muted-foreground font-mono">
        Initializing organization context...
      </div>
    );
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (isLoading) {
      return (
        <div className="p-6 text-sm text-muted-foreground font-mono">
          Verifying role permissions...
        </div>
      );
    }

    const isAllowed = allowedRoles.some((r) => hasRole(r));
    if (roles.length > 0 && !isAllowed) {
      const homeRoute = hasRole('admin')
        ? '/admin'
        : hasRole('agent')
        ? '/agent/tickets'
        : '/portal';
      return (
        <div className="max-w-lg mx-auto my-12 rounded-xl border border-rose-500/30 bg-rose-500/5 p-6 space-y-4">
          <h2 className="text-base font-bold text-rose-700 dark:text-rose-300">
            Access Restricted for Current Role
          </h2>
          <p className="text-xs text-muted-foreground">
            Your active session does not have the required role ({allowedRoles.join(' or ')}) to view this workspace.
            You can return to your role dashboard or switch personas in the top bar.
          </p>
          <button
            type="button"
            onClick={() => navigate(homeRoute)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Go to Role Dashboard
          </button>
        </div>
      );
    }
  }

  return children;
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Customer Portal Routes */}
        <Route
          path="/portal"
          element={
            <RequireAuth allowedRoles={['customer', 'admin']}>
              <CustomerPortal />
            </RequireAuth>
          }
        />
        <Route
          path="/portal/tickets"
          element={
            <RequireAuth allowedRoles={['customer', 'admin']}>
              <CustomerTickets />
            </RequireAuth>
          }
        />
        <Route
          path="/portal/tickets/new"
          element={
            <RequireAuth allowedRoles={['customer', 'admin']}>
              <CustomerNewTicket />
            </RequireAuth>
          }
        />
        <Route
          path="/portal/tickets/:id"
          element={
            <RequireAuth allowedRoles={['customer', 'admin']}>
              <CustomerTicketDetail />
            </RequireAuth>
          }
        />

        {/* Agent Workspace Routes */}
        <Route
          path="/agent"
          element={
            <RequireAuth allowedRoles={['agent', 'admin']}>
              <AgentWorkspace />
            </RequireAuth>
          }
        />
        <Route
          path="/agent/tickets"
          element={
            <RequireAuth allowedRoles={['agent', 'admin']}>
              <AgentTicketQueue />
            </RequireAuth>
          }
        />
        <Route
          path="/agent/tickets/:id"
          element={
            <RequireAuth allowedRoles={['agent', 'admin']}>
              <AgentTicketDetail />
            </RequireAuth>
          }
        />

        {/* Admin Console Routes */}
        <Route
          path="/admin"
          element={
            <RequireAuth allowedRoles={['admin']}>
              <AdminOverview />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <RequireAuth allowedRoles={['admin']}>
              <AdminAnalytics />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <RequireAuth allowedRoles={['admin']}>
              <AdminCategories />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireAuth allowedRoles={['admin']}>
              <AdminUsers />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/system-health"
          element={
            <RequireAuth allowedRoles={['admin']}>
              <AdminSystemHealth />
            </RequireAuth>
          }
        />

        {/* Diagnostic & API Explorer Routes */}
        <Route path="/api" element={<ApiExplorer />} />
        <Route path="/api/health" element={<ApiHealthMonitor />} />
        <Route path="/api/events" element={<ApiEventsStream />} />
        <Route path="/api/tickets" element={<ApiTicketsEndpoint />} />
      </Route>
    </Routes>
  );
}

export default App;
