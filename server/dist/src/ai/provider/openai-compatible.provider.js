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
var OpenAiCompatibleProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAiCompatibleProvider = void 0;
const common_1 = require("@nestjs/common");
const ai_config_service_1 = require("../ai-config.service");
const ai_provider_error_1 = require("./ai-provider.error");
let OpenAiCompatibleProvider = class OpenAiCompatibleProvider {
    static { OpenAiCompatibleProvider_1 = this; }
    aiConfig;
    static DEFAULT_TIMEOUT_MS = 15000;
    logger = new common_1.Logger(OpenAiCompatibleProvider_1.name);
    constructor(aiConfig) {
        this.aiConfig = aiConfig;
    }
    async chat(request) {
        const baseUrl = this.aiConfig.baseUrl();
        const apiKey = this.aiConfig.apiKey();
        const model = this.aiConfig.model();
        if (!baseUrl || !apiKey || !model) {
            throw new ai_provider_error_1.AiProviderError('ai_not_configured', 'AI provider is not configured', { httpStatus: 503 });
        }
        const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
        const payload = {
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
        let response;
        try {
            response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${apiKey}`,
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(OpenAiCompatibleProvider_1.DEFAULT_TIMEOUT_MS),
            });
        }
        catch (error) {
            const durationMs = Date.now() - startedAt;
            if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
                this.logger.warn(`AI provider request timed out after ${durationMs}ms (code=timeout)`);
                throw new ai_provider_error_1.AiProviderError('timeout', `AI provider request timed out after ${OpenAiCompatibleProvider_1.DEFAULT_TIMEOUT_MS}ms`, { httpStatus: 503, retryable: true });
            }
            this.logger.warn(`AI provider request failed after ${durationMs}ms (code=unavailable)`);
            throw new ai_provider_error_1.AiProviderError('unavailable', 'AI provider is unreachable', {
                httpStatus: 503,
                retryable: true,
            });
        }
        if (!response.ok) {
            const errorBody = await this.safeJson(response);
            const upstreamCode = typeof errorBody?.error?.code === 'string'
                ? errorBody.error.code
                : undefined;
            const upstreamMessage = typeof errorBody?.error?.message === 'string'
                ? errorBody.error.message.trim()
                : '';
            if (response.status === 402 && upstreamCode === 'insufficient_credits') {
                this.logger.warn('AI provider rejected the request: insufficient credits');
                throw new ai_provider_error_1.AiProviderError('insufficient_credits', upstreamMessage || 'The AI account is out of credits.', { httpStatus: 402, retryable: false });
            }
            this.logger.warn(`AI provider returned HTTP ${response.status} (code=provider_error)`);
            if (response.status === 401 || response.status === 403) {
                throw new ai_provider_error_1.AiProviderError('auth_failed', 'AI provider rejected the configured credentials', { httpStatus: 503 });
            }
            if (response.status === 429) {
                throw new ai_provider_error_1.AiProviderError('rate_limited', 'AI provider rate limit exceeded', { httpStatus: 503, retryable: true });
            }
            if (response.status >= 500) {
                throw new ai_provider_error_1.AiProviderError('unavailable', `AI provider is temporarily unavailable (HTTP ${response.status})`, { httpStatus: 503, retryable: true });
            }
            throw new ai_provider_error_1.AiProviderError('request_rejected', `AI provider rejected the request (HTTP ${response.status})`, { httpStatus: 503 });
        }
        const body = await this.safeJson(response);
        const message = body?.choices?.[0]?.message;
        const content = typeof message?.content === 'string' ? message.content : '';
        if (content.trim() === '') {
            this.logger.warn('AI provider returned an empty completion');
            throw new ai_provider_error_1.AiProviderError('invalid_response', 'AI provider returned an empty or malformed response', { httpStatus: 502 });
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
    async safeJson(response) {
        try {
            return await response.json();
        }
        catch {
            return null;
        }
    }
};
exports.OpenAiCompatibleProvider = OpenAiCompatibleProvider;
exports.OpenAiCompatibleProvider = OpenAiCompatibleProvider = OpenAiCompatibleProvider_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ai_config_service_1.AiConfigService])
], OpenAiCompatibleProvider);
function numberOrUndefined(value) {
    return typeof value === 'number' && Number.isFinite(value)
        ? value
        : undefined;
}
//# sourceMappingURL=openai-compatible.provider.js.map