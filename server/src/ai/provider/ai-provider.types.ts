/**
 * Shared, provider-agnostic boundary for LLM calls.
 *
 * Capability services depend only on this interface; the concrete provider
 * (`OpenAiCompatibleProvider`) is bound to the `AI_PROVIDER` token and can be
 * replaced by a fake in tests through Nest's dependency injection.
 */

export const AI_PROVIDER = Symbol('AI_PROVIDER');

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiResponseSchema {
  /** Stable name used by the provider's structured-output request. */
  name: string;
  /** JSON Schema the model output must conform to. */
  schema: Record<string, unknown>;
}

export interface AiChatRequest {
  messages: AiChatMessage[];
  temperature: number;
  maxTokens: number;
  responseSchema: AiResponseSchema;
  /** Optional tool definitions. Capabilities without tools omit this. */
  tools?: unknown[];
}

export interface AiChatUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AiChatResult {
  /** Raw text content returned by the model (expected to be JSON). */
  content: string;
  usage?: AiChatUsage;
}

export interface AiProvider {
  chat(request: AiChatRequest): Promise<AiChatResult>;
}
