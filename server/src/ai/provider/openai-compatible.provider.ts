import { Injectable, Logger } from '@nestjs/common';
import { AiConfigService } from '../ai-config.service';
import { AiProviderError } from './ai-provider.error';
import type {
  AiChatRequest,
  AiChatResult,
  AiProvider,
} from './ai-provider.types';

/**
 * OpenAI-compatible Chat Completions provider.
 *
 * Configuration is read from the environment on every call (through
 * ConfigService) so preview / deployment only differ in env values and a
 * change to APP_AI_BASE_URL / APP_AI_API_KEY / APP_AI_MODEL takes effect
 * without a rebuild. No provider URL, key or model name is hard-coded here.
 */
@Injectable()
export class OpenAiCompatibleProvider implements AiProvider {
  // Triage makes two calls in one request: 2 x 12 s stays inside the 30 s a container gets to stop.
  private static readonly DEFAULT_TIMEOUT_MS = 12000;
  private readonly logger = new Logger(OpenAiCompatibleProvider.name);

  constructor(private readonly aiConfig: AiConfigService) {}

  async chat(request: AiChatRequest): Promise<AiChatResult> {
    const baseUrl = this.aiConfig.baseUrl();
    const apiKey = this.aiConfig.apiKey();
    const model = this.aiConfig.model();

    if (!baseUrl || !apiKey || !model) {
      throw new AiProviderError(
        'ai_not_configured',
        'AI provider is not configured',
        { httpStatus: 503 },
      );
    }

    const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const payload: Record<string, unknown> = {
      model,
      messages: request.messages,
      temperature: request.temperature,
      max_tokens: request.maxTokens,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: request.responseSchema.name,
          strict: true,
          schema: request.responseSchema.schema,
        },
      },
    };
    if (Array.isArray(request.tools) && request.tools.length > 0) {
      payload.tools = request.tools;
    }

    const startedAt = Date.now();
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(
          OpenAiCompatibleProvider.DEFAULT_TIMEOUT_MS,
        ),
      });
    } catch (error: any) {
      const durationMs = Date.now() - startedAt;
      if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
        this.logger.warn(
          `AI provider request timed out after ${durationMs}ms (code=timeout)`,
        );
        throw new AiProviderError(
          'timeout',
          `AI provider request timed out after ${OpenAiCompatibleProvider.DEFAULT_TIMEOUT_MS}ms`,
          { httpStatus: 503, retryable: true },
        );
      }
      this.logger.warn(
        `AI provider request failed after ${durationMs}ms (code=unavailable)`,
      );
      throw new AiProviderError('unavailable', 'AI provider is unreachable', {
        httpStatus: 503,
        retryable: true,
      });
    }

    if (!response.ok) {
      const errorBody = await this.safeJson(response);
      const upstreamCode =
        typeof errorBody?.error?.code === 'string'
          ? errorBody.error.code
          : undefined;
      const upstreamMessage =
        typeof errorBody?.error?.message === 'string'
          ? errorBody.error.message.trim()
          : '';

      if (response.status === 402 && upstreamCode === 'insufficient_credits') {
        // Not retried on purpose: the account is out of credits and the caller
        // needs the provider's message verbatim.
        this.logger.warn(
          'AI provider rejected the request: insufficient credits',
        );
        throw new AiProviderError(
          'insufficient_credits',
          upstreamMessage || 'The AI account is out of credits.',
          { httpStatus: 402, retryable: false },
        );
      }

      this.logger.warn(
        `AI provider returned HTTP ${response.status} (code=provider_error)`,
      );

      if (response.status === 401 || response.status === 403) {
        throw new AiProviderError(
          'auth_failed',
          'AI provider rejected the configured credentials',
          { httpStatus: 503 },
        );
      }
      if (response.status === 429) {
        throw new AiProviderError(
          'rate_limited',
          'AI provider rate limit exceeded',
          { httpStatus: 503, retryable: true },
        );
      }
      if (response.status >= 500) {
        throw new AiProviderError(
          'unavailable',
          `AI provider is temporarily unavailable (HTTP ${response.status})`,
          { httpStatus: 503, retryable: true },
        );
      }
      throw new AiProviderError(
        'request_rejected',
        `AI provider rejected the request (HTTP ${response.status})`,
        { httpStatus: 503 },
      );
    }

    const body = await this.safeJson(response);
    const message = body?.choices?.[0]?.message;
    const content = typeof message?.content === 'string' ? message.content : '';
    if (content.trim() === '') {
      this.logger.warn('AI provider returned an empty completion');
      throw new AiProviderError(
        'invalid_response',
        'AI provider returned an empty or malformed response',
        { httpStatus: 502 },
      );
    }

    const usage = body?.usage;
    return {
      content,
      usage: usage
        ? {
            promptTokens: numberOrUndefined(usage.prompt_tokens),
            completionTokens: numberOrUndefined(usage.completion_tokens),
            totalTokens: numberOrUndefined(usage.total_tokens),
          }
        : undefined,
    };
  }

  private async safeJson(response: Response): Promise<any> {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
}

function numberOrUndefined(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}
