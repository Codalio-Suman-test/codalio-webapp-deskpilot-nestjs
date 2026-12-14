import { TicketAiService } from '../ticket-ai.service';
export declare class SystemAiController {
    private readonly ticketAi;
    private readonly logger;
    constructor(ticketAi: TicketAiService);
    aiStatus(req: any): Promise<{
        status: string;
        mode: "live" | "unconfigured";
        provider: import("../ai-config.service").AiProviderPublicConfig;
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
}
