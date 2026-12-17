import { configureApi, api } from '@rhino-dev/rhino-react';

configureApi({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  tenancy: 'path',
});

export { api };

export interface DemoPresetCredential {
  roleKey: 'customer' | 'agent' | 'admin';
  label: string;
  persona: string;
  email: string;
  password: string;
  roleTitle: string;
  badge: string;
  description: string;
  route: string;
  orgSlug: string;
}

export const DEMO_PRESET_CREDENTIALS: Record<string, DemoPresetCredential> = {
  customer: {
    roleKey: 'customer',
    label: 'Customer',
    persona: 'Alex Rivera',
    email: 'alex.rivera@acme.io',
    password: import.meta.env.VITE_DEMO_PASSWORD ?? '',
    roleTitle: 'Support Customer (DeskPilot Demo Org)',
    badge: 'ROLE_CUSTOMER',
    description:
      'Submit tickets, view real-time status updates, and reply on threads without reopening resolved tickets.',
    route: '/portal',
    orgSlug: 'demo-org',
  },
  agent: {
    roleKey: 'agent',
    label: 'Agent',
    persona: 'Jordan Chen',
    email: 'jordan.chen@deskpilot.io',
    password: import.meta.env.VITE_DEMO_PASSWORD ?? '',
    roleTitle: 'Senior Support Agent',
    badge: 'ROLE_AGENT',
    description:
      'High-density inbox triage, ticket assignment, lifecycle state transitions, and AI Copilot draft review.',
    route: '/agent/tickets',
    orgSlug: 'demo-org',
  },
  admin: {
    roleKey: 'admin',
    label: 'Admin',
    persona: 'Morgan Vance',
    email: 'morgan.vance@deskpilot.io',
    password: import.meta.env.VITE_DEMO_PASSWORD ?? '',
    roleTitle: 'Support Administrator',
    badge: 'ROLE_ADMIN',
    description:
      'Manage taxonomy categories, agent rosters, SLA analytics, and single-PostgreSQL queue worker health.',
    route: '/admin',
    orgSlug: 'demo-org',
  },
};

export function formatMutationError(err: any, fallback = 'Request failed. Please check your input and try again.'): {
  summary: string;
  fieldErrors: Record<string, string[]>;
} {
  const responseData = err?.response?.data;
  const rawErrors = responseData?.errors ?? responseData?.details?.errors;
  const fieldErrors: Record<string, string[]> = {};

  if (rawErrors && typeof rawErrors === 'object') {
    for (const [field, messages] of Object.entries(rawErrors)) {
      if (Array.isArray(messages)) {
        fieldErrors[field] = messages.map(String);
      } else if (typeof messages === 'string') {
        fieldErrors[field] = [messages];
      }
    }
  }

  const fieldMessages = Object.entries(fieldErrors).flatMap(([field, msgs]) =>
    msgs.map((m) => (field === '_' ? m : `${field}: ${m}`)),
  );

  if (fieldMessages.length > 0) {
    return {
      summary: fieldMessages.join(' • '),
      fieldErrors,
    };
  }

  if (typeof responseData?.message === 'string' && responseData.message.trim().length > 0) {
    return {
      summary: responseData.message,
      fieldErrors,
    };
  }

  if (typeof err?.message === 'string' && err.message.trim().length > 0) {
    return {
      summary: err.message,
      fieldErrors,
    };
  }

  return {
    summary: fallback,
    fieldErrors,
  };
}
