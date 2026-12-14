import { ResourceScopeService, type ResourceContext } from '@rhino-dev/rhino-nestjs';
import { AiConfigService } from './ai-config.service';
import { AutomatedTicketCategorizationService } from './capabilities/automated-ticket-categorization.service';
import { FirstResponseReplyDraftingService } from './capabilities/first-response-reply-drafting.service';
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
    category: {
        id: number;
        name: string;
        slug: string;
    };
}
export declare class TicketAiService {
    private readonly scope;
    private readonly categorization;
    private readonly replyDrafting;
    private readonly aiConfig;
    private readonly logger;
    constructor(scope: ResourceScopeService, categorization: AutomatedTicketCategorizationService, replyDrafting: FirstResponseReplyDraftingService, aiConfig: AiConfigService);
    getStatus(ctx: ResourceContext, ticketId: number): Promise<TicketAiStatusPayload>;
    retry(ctx: ResourceContext, ticketId: number): Promise<TicketAiStatusPayload>;
    applyCategory(ctx: ResourceContext, ticketId: number, body: unknown): Promise<ApplyCategoryPayload>;
    getSystemStatus(ctx: ResourceContext): Promise<{
        status: string;
        mode: "live" | "unconfigured";
        provider: import("./ai-config.service").AiProviderPublicConfig;
        queue: {
            driver: string;
            pending_jobs: number;
            failed_jobs: number;
            worker_status: string;
            processing_mode: string;
        };
        worker: {
            status: string;
            processing_mode: string;
            ready: boolean;
        };
        timestamp: string;
    }>;
    private loadTicketAndCategories;
    private updateTicket;
    private toStatusPayload;
    private resolveSuggestedCategory;
    private storageErrorMessage;
}
