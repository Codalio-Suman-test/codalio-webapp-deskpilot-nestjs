"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TicketAiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketAiService = void 0;
const common_1 = require("@nestjs/common");
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
const ai_config_service_1 = require("./ai-config.service");
const automated_ticket_categorization_service_1 = require("./capabilities/automated-ticket-categorization.service");
const first_response_reply_drafting_service_1 = require("./capabilities/first-response-reply-drafting.service");
const ai_provider_error_1 = require("./provider/ai-provider.error");
const PRIORITIES = new Set(['low', 'medium', 'high', 'urgent']);
const APPLY_CATEGORY_FIELDS = new Set(['category_id', 'categoryId']);
let TicketAiService = TicketAiService_1 = class TicketAiService {
    scope;
    categorization;
    replyDrafting;
    aiConfig;
    logger = new common_1.Logger(TicketAiService_1.name);
    constructor(scope, categorization, replyDrafting, aiConfig) {
        this.scope = scope;
        this.categorization = categorization;
        this.replyDrafting = replyDrafting;
        this.aiConfig = aiConfig;
    }
    async getStatus(ctx, ticketId) {
        const { ticket, categories } = await this.loadTicketAndCategories(ctx, ticketId);
        return this.toStatusPayload(ticket, categories);
    }
    async retry(ctx, ticketId) {
        const { ticket, categories } = await this.loadTicketAndCategories(ctx, ticketId);
        const subject = typeof ticket.subject === 'string' ? ticket.subject.trim() : '';
        const description = typeof ticket.description === 'string' ? ticket.description.trim() : '';
        const customerName = typeof ticket.user?.name === 'string' ? ticket.user.name.trim() : '';
        const activeCategories = categories
            .filter((category) => category.is_active !== false)
            .map((category) => ({
            id: Number(category.id),
            name: String(category.name),
            description: category.description ?? '',
        }));
        if (!subject) {
            throw new ai_provider_error_1.AiInputError('Ticket subject is required for AI triage');
        }
        if (!description) {
            throw new ai_provider_error_1.AiInputError('Ticket description is required for AI triage');
        }
        if (!customerName) {
            throw new ai_provider_error_1.AiInputError('Ticket customer name is required for AI triage');
        }
        if (activeCategories.length === 0) {
            throw new ai_provider_error_1.AiInputError('At least one active category is required for AI triage');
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
            this.logger.log(`AI triage completed for ticket ${ticket.id} in organization ${organizationId}`);
            const refreshed = await this.loadTicketAndCategories(ctx, ticketId);
            return this.toStatusPayload(refreshed.ticket, refreshed.categories);
        }
        catch (error) {
            const message = this.storageErrorMessage(error);
            await this.updateTicket(ctx, ticket.id, {
                ai_draft_status: 'failed',
                ai_draft_error: message,
            });
            if (organizationId) {
                try {
                    const failedJobsDelegate = this.scope.delegate('failed-jobs');
                    if (failedJobsDelegate &&
                        typeof failedJobsDelegate.create === 'function') {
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
                }
                catch {
                }
            }
            this.logger.warn(`AI triage failed for ticket ${ticket.id} in organization ${organizationId}: ${message}`);
            throw error;
        }
    }
    async applyCategory(ctx, ticketId, body) {
        const { ticket, categories } = await this.loadTicketAndCategories(ctx, ticketId);
        let requestedCategoryId = null;
        if (body !== undefined && body !== null) {
            if (typeof body !== 'object' || Array.isArray(body)) {
                throw new ai_provider_error_1.AiInputError('Request body must be a JSON object');
            }
            const record = body;
            const unknownKeys = Object.keys(record).filter((key) => !APPLY_CATEGORY_FIELDS.has(key));
            if (unknownKeys.length > 0) {
                throw new ai_provider_error_1.AiInputError(`Unknown field(s) in request body: ${unknownKeys.join(', ')}`);
            }
            const rawValue = record.category_id ?? record.categoryId;
            if (rawValue !== undefined && rawValue !== null && rawValue !== '') {
                requestedCategoryId = parseCategoryId(rawValue);
            }
        }
        let category;
        if (requestedCategoryId !== null) {
            category = categories.find((candidate) => Number(candidate.id) === requestedCategoryId);
            if (!category) {
                throw new ai_provider_error_1.AiInputError('Category not found in this organization');
            }
        }
        else {
            category = this.resolveSuggestedCategory(ticket.ai_suggested_category, categories);
            if (!category) {
                throw new ai_provider_error_1.AiInputError('Ticket has no AI-suggested category to apply');
            }
        }
        if (category.is_active === false &&
            Number(ticket.category_id) !== Number(category.id)) {
            throw new ai_provider_error_1.AiInputError('Archived categories cannot be applied to tickets');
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
    async getSystemStatus(ctx) {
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
    async loadTicketAndCategories(ctx, ticketId) {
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
            throw new common_1.NotFoundException({
                code: 'NOT_FOUND',
                message: 'Ticket not found',
            });
        }
        return { ticket, categories };
    }
    async updateTicket(ctx, ticketId, data) {
        const organizationId = ctx.organization?.id;
        const result = await this.scope.delegate('tickets').updateMany({
            where: { id: ticketId, organizationId },
            data,
        });
        if (!result || result.count === 0) {
            throw new common_1.NotFoundException({
                code: 'NOT_FOUND',
                message: 'Ticket not found',
            });
        }
    }
    toStatusPayload(ticket, categories) {
        const status = normalizeAiStatus(ticket.ai_draft_status);
        const resolved = this.resolveSuggestedCategory(ticket.ai_suggested_category, categories);
        const draftReply = typeof ticket.ai_draft_content === 'string'
            ? ticket.ai_draft_content
            : null;
        const errorMessage = typeof ticket.ai_draft_error === 'string' ? ticket.ai_draft_error : null;
        return {
            ticket_id: Number(ticket.id),
            status,
            ai_draft_status: status,
            suggested_category_id: resolved ? Number(resolved.id) : null,
            suggested_category_name: resolved ? String(resolved.name) : null,
            suggested_category: resolved !== null
                ? String(resolved.name)
                : typeof ticket.ai_suggested_category === 'string' &&
                    ticket.ai_suggested_category.trim() !== ''
                    ? ticket.ai_suggested_category
                    : null,
            confidence: typeof ticket.ai_confidence === 'number' ? ticket.ai_confidence : null,
            reasoning: typeof ticket.ai_category_reasoning === 'string'
                ? ticket.ai_category_reasoning
                : null,
            draft_reply: draftReply,
            draft_reasoning: typeof ticket.ai_draft_reasoning === 'string'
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
    resolveSuggestedCategory(rawValue, categories) {
        if (rawValue === null || rawValue === undefined)
            return null;
        const value = String(rawValue).trim();
        if (value === '')
            return null;
        if (/^\d+$/.test(value)) {
            const byId = categories.find((candidate) => Number(candidate.id) === Number(value));
            if (byId)
                return byId;
        }
        const lowered = value.toLowerCase();
        const byName = categories.find((candidate) => typeof candidate.name === 'string' &&
            candidate.name.trim().toLowerCase() === lowered);
        return byName ?? null;
    }
    storageErrorMessage(error) {
        const raw = error instanceof ai_provider_error_1.AiError
            ? error.message
            : 'AI triage failed unexpectedly';
        return String(raw).replace(/\s+/g, ' ').trim().slice(0, 500);
    }
};
exports.TicketAiService = TicketAiService;
exports.TicketAiService = TicketAiService = TicketAiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [rhino_nestjs_1.ResourceScopeService,
        automated_ticket_categorization_service_1.AutomatedTicketCategorizationService,
        first_response_reply_drafting_service_1.FirstResponseReplyDraftingService,
        ai_config_service_1.AiConfigService])
], TicketAiService);
function normalizeAiStatus(value) {
    return value === 'ready' || value === 'failed' ? value : 'pending';
}
function parseCategoryId(rawValue) {
    if (typeof rawValue === 'number') {
        if (Number.isInteger(rawValue) && rawValue > 0)
            return rawValue;
        throw new ai_provider_error_1.AiInputError('category_id must be a positive integer');
    }
    if (typeof rawValue === 'string' && /^\d+$/.test(rawValue.trim())) {
        const parsed = Number(rawValue.trim());
        if (Number.isSafeInteger(parsed) && parsed > 0)
            return parsed;
    }
    throw new ai_provider_error_1.AiInputError('category_id must be a positive integer');
}
//# sourceMappingURL=ticket-ai.service.js.map