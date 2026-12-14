export declare const AI_PROVIDER: unique symbol;
export interface AiChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
export interface AiResponseSchema {
    name: string;
    schema: Record<string, unknown>;
}
export interface AiChatRequest {
    messages: AiChatMessage[];
    temperature: number;
    maxTokens: number;
    responseSchema: AiResponseSchema;
    tools?: unknown[];
}
export interface AiChatUsage {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
}
export interface AiChatResult {
    content: string;
    usage?: AiChatUsage;
}
export interface AiProvider {
    chat(request: AiChatRequest): Promise<AiChatResult>;
}
