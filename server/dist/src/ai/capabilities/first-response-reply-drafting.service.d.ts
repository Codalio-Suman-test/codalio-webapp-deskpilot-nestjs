import { type AiProvider } from '../provider/ai-provider.types';
import { PromptFileService } from '../prompt/prompt-file.service';
import { StructuredOutputValidator } from '../validation/structured-output.validator';
export declare const REPLY_DRAFTING_CAPABILITY_SLUG = "first-response-reply-drafting";
export interface ReplyDraftInput {
    ticket: {
        id: number;
        subject: string;
        description: string;
        priority: string;
    };
    customer: {
        name: string;
    };
    suggestedCategory: {
        name: string;
    } | null;
}
export interface ReplyDraftOutput {
    draftReply: string;
    draftReasoning: string;
}
export declare class FirstResponseReplyDraftingService {
    private readonly provider;
    private readonly promptFiles;
    private readonly validator;
    private static readonly TEMPERATURE;
    private static readonly MAX_TOKENS;
    private static readonly MAX_DRAFT_LENGTH;
    constructor(provider: AiProvider, promptFiles: PromptFileService, validator: StructuredOutputValidator);
    run(input: ReplyDraftInput): Promise<ReplyDraftOutput>;
    private buildUserMessage;
}
