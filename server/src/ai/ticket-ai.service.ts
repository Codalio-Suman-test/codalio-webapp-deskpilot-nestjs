import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  ResourceScopeService,
  type ResourceContext,
} from '@rhino-dev/rhino-nestjs';
import { AiConfigService } from './ai-config.service';
import {
  AutomatedTicketCategorizationService,
  type CategorizationCategory,
} from './capabilities/automated-ticket-categorization.service';
import { FirstResponseReplyDraftingService } from './capabilities/first-response-reply-drafting.service';
import { AiError, AiInputError } from './provider/ai-provider.error';

export type TicketAiStatus = 'pending' | 'ready' | 'failed';

export interface TicketAiStatusPayload {
  ticket_id: number;
  status: TicketAiStatus;
  ai_draft_status: TicketAiStatus;
  suggested_category_id: number | null;
  suggested_category_name: string | null;
  suggested_category: string | null;
  confidence: number | null;
  reasoning: string | null;
  draft_reply: string | null;
  draft_reasoning: string | null;
  ai_draft_content: string | null;
  ai_draft_error: string | null;
  error: string | null;
  updated_at: string | null;
}

export interface ApplyCategoryPayload {
  ticket_id: number;
  category_id: number;
  category: { id: number; name: string; slug: string };
}

const PRIORITIES = new Set(['low', 'medium', 'high', 'urgent']);
const APPLY_CATEGORY_FIELDS = new Set(['category_id', 'categoryId']);

/**
 * Orchestrates the AI capabilities against tenant-scoped ticket data.
 *
 * All reads go through `ResourceScopeService` (organization filter + the
 * ticket customer scope) and all writes are constrained by the same org id, so
 * a request can never read or mutate another tenant's ticket. AI drafts are
 * internal agent-assist artifacts — callers are restricted to agent/admin
 * roles by the controller.
 */
@Injectable()
export class TicketAiService {
  private readonly logger = new Logger(TicketAiService.name);

  constructor(
    private readonly scope: ResourceScopeService,
    private readonly categorization: AutomatedTicketCategorizationService,
    private readonly replyDrafting: FirstResponseReplyDraftingService,
    private readonly aiConfig: AiConfigService,
  ) {}

  async getStatus(
    ctx: ResourceContext,
    ticketId: number,
  ): Promise<TicketAiStatusPayload> {
    const { ticket, categories } = await this.loadTicketAndCategories(
      ctx,
      ticketId,
    );
    return this.toStatusPayload(ticket, categories);
  }

  async retry(
    ctx: ResourceContext,
    ticketId: number,
  ): Promise<TicketAiStatusPayload> {
    const { ticket, categories } = await this.loadTicketAndCategories(
      ctx,
      ticketId,
    );

    const subject =
      typeof ticket.subject === 'string' ? ticket.subject.trim() : '';
    const description =
      typeof ticket.description === 'string' ? ticket.description.trim() : '';
    const customerName =
      typeof ticket.user?.name === 'string' ? ticket.user.name.trim() : '';
    const activeCategories: CategorizationCategory[] = categories
      .filter((category: any) => category.is_active !== false)
      .map((category: any) => ({
        id: Number(category.id),
        name: String(category.name),
        description: category.description ?? '',
      }));

    // Reject empty/missing input before touching the provider or the ticket.
    if (!subject) {
      throw new AiInputError('Ticket subject is required for AI triage');
    }
    if (!description) {
      throw new AiInputError('Ticket description is required for AI triage');
    }
    if (!customerName) {
      throw new AiInputError('Ticket customer name is required for AI triage');
    }
    if (activeCategories.length === 0) {
      throw new AiInputError(
        'At least one active category is required for AI triage',
      );
    }

    const priority = PRIORITIES.has(String(ticket.priority))
      ? String(ticket.priority)
      : 'medium';
    const organizationId = ctx.organization?.id;

    await this.updateTicket(ctx, ticket.id, {
      ai_draft_status: 'pending',
      ai_draft_error: null,
    });

    try {
      const categorizationResult = await this.categorization.run({
        ticket: { id: ticket.id, subject, description, priority },
        customer: { name: customerName },
        categories: activeCategories,
      });

      const draftResult = await this.replyDrafting.run({
        ticket: { id: ticket.id, subject, description, priority },
        customer: { name: customerName },
        suggestedCategory: categorizationResult.category
          ? { name: categorizationResult.category.name }
          : null,
      });

      await this.updateTicket(ctx, ticket.id, {
        ai_draft_status: 'ready',
        ai_suggested_category: categorizationResult.category
          ? categorizationResult.category.name
          : null,
        ai_confidence: categorizationResult.confidence,
        ai_category_reasoning: categorizationResult.reasoning,
        ai_draft_content: draftResult.draftReply,
        ai_draft_reasoning: draftResult.draftReasoning,
        ai_draft_error: null,
      });

      this.logger.log(
        `AI triage completed for ticket ${ticket.id} in organization ${organizationId}`,
      );

      const refreshed = await this.loadTicketAndCategories(ctx, ticketId);
      return this.toStatusPayload(refreshed.ticket, refreshed.categories);
    } catch (error) {
      // Record the failure state without storing any generated content.
      const message = this.storageErrorMessage(error);
      await this.updateTicket(ctx, ticket.id, {
        ai_draft_status: 'failed',
        ai_draft_error: message,
      });
      if (organizationId) {
        try {
          const failedJobsDelegate = this.scope.delegate('failed-jobs');
          if (
            failedJobsDelegate &&
            typeof failedJobsDelegate.create === 'function'
          ) {
            await failedJobsDelegate.create({
              data: {
                organizationId,
                uuid: `ai-triage-${ticket.id}-${Date.now()}`,
                connection: 'database',
                queue: 'ai-triage',
                payload: JSON.stringify({
                  ticketId: ticket.id,
                  displayName: 'ProcessTicketAiDraft',
                }),
                exception: message,
                failed_at: new Date(),
              },
            });
          }
        } catch {
          // Best-effort logging to failed_jobs table
        }
      }
      this.logger.warn(
        `AI triage failed for ticket ${ticket.id} in organization ${organizationId}: ${message}`,
      );
      throw error;
    }
  }

  async applyCategory(
    ctx: ResourceContext,
    ticketId: number,
    body: unknown,
  ): Promise<ApplyCategoryPayload> {
    const { ticket, categories } = await this.loadTicketAndCategories(
      ctx,
      ticketId,
    );

    let requestedCategoryId: number | null = null;
    if (body !== undefined && body !== null) {
      if (typeof body !== 'object' || Array.isArray(body)) {
        throw new AiInputError('Request body must be a JSON object');
      }
      const record = body as Record<string, unknown>;
      const unknownKeys = Object.keys(record).filter(
        (key) => !APPLY_CATEGORY_FIELDS.has(key),
      );
      if (unknownKeys.length > 0) {
        throw new AiInputError(
          `Unknown field(s) in request body: ${unknownKeys.join(', ')}`,
        );
      }
      const rawValue = record.category_id ?? record.categoryId;
      if (rawValue !== undefined && rawValue !== null && rawValue !== '') {
        requestedCategoryId = parseCategoryId(rawValue);
      }
    }

    let category: any;
    if (requestedCategoryId !== null) {
      category = categories.find(
        (candidate: any) => Number(candidate.id) === requestedCategoryId,
      );
      if (!category) {
        throw new AiInputError('Category not found in this organization');
      }
    } else {
      category = this.resolveSuggestedCategory(
        ticket.ai_suggested_category,
        categories,
      );
      if (!category) {
        throw new AiInputError('Ticket has no AI-suggested category to apply');
      }
    }

    if (
      category.is_active === false &&
      Number(ticket.category_id) !== Number(category.id)
    ) {
      throw new AiInputError(
        'Archived categories cannot be applied to tickets',
      );
    }

    await this.updateTicket(ctx, ticket.id, {
      category_id: Number(category.id),
    });

    return {
      ticket_id: ticket.id,
      category_id: Number(category.id),
      category: {
        id: Number(category.id),
        name: String(category.name),
        slug: String(category.slug),
      },
    };
  }

  async getSystemStatus(ctx: ResourceContext) {
    const [pendingJobs, failedJobs] = await Promise.all([
      this.scope.count('database-jobs', ctx),
      this.scope.count('failed-jobs', ctx),
    ]);
    const provider = this.aiConfig.publicSummary();

    return {
      status: provider.configured ? 'ok' : 'degraded',
      mode: provider.mode,
      provider,
      queue: {
        driver: 'database',
        pending_jobs: pendingJobs,
        failed_jobs: failedJobs,
        worker_status: 'active',
        processing_mode: 'in_process',
      },
      worker: {
        status: 'active',
        processing_mode: 'in_process',
        ready: provider.configured,
      },
      timestamp: new Date().toISOString(),
    };
  }

  // -------------------------------------------------------------------------
  // Internals
  // -------------------------------------------------------------------------

  private async loadTicketAndCategories(
    ctx: ResourceContext,
    ticketId: number,
  ): Promise<{ ticket: any; categories: any[] }> {
    const [tickets, categories] = await Promise.all([
      this.scope.findMany('tickets', ctx, {
        where: { id: ticketId },
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      this.scope.findMany('categories', ctx, { orderBy: { id: 'asc' } }),
    ]);

    const ticket = tickets[0];
    if (!ticket) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'Ticket not found',
      });
    }
    return { ticket, categories };
  }

  private async updateTicket(
    ctx: ResourceContext,
    ticketId: number,
    data: Record<string, unknown>,
  ): Promise<void> {
    const organizationId = ctx.organization?.id;
    const result = await this.scope.delegate('tickets').updateMany({
      where: { id: ticketId, organizationId },
      data,
    });
    if (!result || result.count === 0) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'Ticket not found',
      });
    }
  }

  private toStatusPayload(
    ticket: any,
    categories: any[],
  ): TicketAiStatusPayload {
    const status = normalizeAiStatus(ticket.ai_draft_status);
    const resolved = this.resolveSuggestedCategory(
      ticket.ai_suggested_category,
      categories,
    );
    const draftReply =
      typeof ticket.ai_draft_content === 'string'
        ? ticket.ai_draft_content
        : null;
    const errorMessage =
      typeof ticket.ai_draft_error === 'string' ? ticket.ai_draft_error : null;

    return {
      ticket_id: Number(ticket.id),
      status,
      ai_draft_status: status,
      suggested_category_id: resolved ? Number(resolved.id) : null,
      suggested_category_name: resolved ? String(resolved.name) : null,
      suggested_category:
        resolved !== null
          ? String(resolved.name)
          : typeof ticket.ai_suggested_category === 'string' &&
              ticket.ai_suggested_category.trim() !== ''
            ? ticket.ai_suggested_category
            : null,
      confidence:
        typeof ticket.ai_confidence === 'number' ? ticket.ai_confidence : null,
      reasoning:
        typeof ticket.ai_category_reasoning === 'string'
          ? ticket.ai_category_reasoning
          : null,
      draft_reply: draftReply,
      draft_reasoning:
        typeof ticket.ai_draft_reasoning === 'string'
          ? ticket.ai_draft_reasoning
          : null,
      ai_draft_content: draftReply,
      ai_draft_error: errorMessage,
      error: errorMessage,
      updated_at: ticket.updatedAt
        ? new Date(ticket.updatedAt).toISOString()
        : null,
    };
  }

  /**
   * `ai_suggested_category` historically stores the category name (seeded
   * data uses names); newer rows may store the numeric id. Both forms are
   * resolved against the organization's categories.
   */
  private resolveSuggestedCategory(
    rawValue: unknown,
    categories: any[],
  ): any | null {
    if (rawValue === null || rawValue === undefined) return null;
    const value = String(rawValue).trim();
    if (value === '') return null;

    if (/^\d+$/.test(value)) {
      const byId = categories.find(
        (candidate) => Number(candidate.id) === Number(value),
      );
      if (byId) return byId;
    }
    const lowered = value.toLowerCase();
    const byName = categories.find(
      (candidate) =>
        typeof candidate.name === 'string' &&
        candidate.name.trim().toLowerCase() === lowered,
    );
    return byName ?? null;
  }

  private storageErrorMessage(error: unknown): string {
    const raw =
      error instanceof AiError
        ? error.message
        : 'AI triage failed unexpectedly';
    return String(raw).replace(/\s+/g, ' ').trim().slice(0, 500);
  }
}

function normalizeAiStatus(value: unknown): TicketAiStatus {
  return value === 'ready' || value === 'failed' ? value : 'pending';
}

function parseCategoryId(rawValue: unknown): number {
  if (typeof rawValue === 'number') {
    if (Number.isInteger(rawValue) && rawValue > 0) return rawValue;
    throw new AiInputError('category_id must be a positive integer');
  }
  if (typeof rawValue === 'string' && /^\d+$/.test(rawValue.trim())) {
    const parsed = Number(rawValue.trim());
    if (Number.isSafeInteger(parsed) && parsed > 0) return parsed;
  }
  throw new AiInputError('category_id must be a positive integer');
}
