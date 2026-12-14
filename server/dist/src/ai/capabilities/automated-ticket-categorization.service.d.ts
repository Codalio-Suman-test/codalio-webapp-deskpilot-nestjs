import { type AiProvider } from '../provider/ai-provider.types';
import { PromptFileService } from '../prompt/prompt-file.service';
import { StructuredOutputValidator } from '../validation/structured-output.validator';
export declare const CATEGORIZATION_CAPABILITY_SLUG = "automated-ticket-categorization";
export interface CategorizationCategory {
    id: number;
    name: string;
    description?: string | null;
}
export interface CategorizationInput {
    ticket: {
        id: number;
        subject: string;
        description: string;
        priority: string;
    };
    customer: {
        name: string;
    };
    categories: CategorizationCategory[];
}
export interface CategorizationOutput {
    category: {
        id: number;
        name: string;
    } | null;
    confidence: number;
    reasoning: string;
}
export declare class AutomatedTicketCategorizationService {
    private readonly provider;
    private readonly promptFiles;
    private readonly validator;
    private static readonly TEMPERATURE;
    private static readonly MAX_TOKENS;
    constructor(provider: AiProvider, promptFiles: PromptFileService, validator: StructuredOutputValidator);
    run(input: CategorizationInput): Promise<CategorizationOutput>;
    private buildUserMessage;
}
