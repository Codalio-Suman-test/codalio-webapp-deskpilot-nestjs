import { TicketAiService } from '../ticket-ai.service';
export declare class TicketAiController {
    private readonly ticketAi;
    private readonly logger;
    constructor(ticketAi: TicketAiService);
    status(id: string, req: any): Promise<import("../ticket-ai.service").TicketAiStatusPayload>;
    retry(id: string, req: any): Promise<import("../ticket-ai.service").TicketAiStatusPayload>;
    applyCategory(id: string, body: unknown, req: any): Promise<import("../ticket-ai.service").ApplyCategoryPayload>;
    private handle;
}
