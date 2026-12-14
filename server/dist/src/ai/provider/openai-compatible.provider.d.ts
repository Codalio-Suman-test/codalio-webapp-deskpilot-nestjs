import { AiConfigService } from '../ai-config.service';
import type { AiChatRequest, AiChatResult, AiProvider } from './ai-provider.types';
export declare class OpenAiCompatibleProvider implements AiProvider {
    private readonly aiConfig;
    private static readonly DEFAULT_TIMEOUT_MS;
    private readonly logger;
    constructor(aiConfig: AiConfigService);
    chat(request: AiChatRequest): Promise<AiChatResult>;
    private safeJson;
}
