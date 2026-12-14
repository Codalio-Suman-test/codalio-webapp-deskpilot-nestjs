export type AiErrorCode = 'ai_not_configured' | 'insufficient_credits' | 'timeout' | 'rate_limited' | 'auth_failed' | 'unavailable' | 'request_rejected' | 'invalid_response' | 'invalid_output' | 'invalid_input';
export interface AiErrorOptions {
    httpStatus?: number;
    retryable?: boolean;
    cause?: unknown;
}
export declare class AiError extends Error {
    readonly code: AiErrorCode;
    readonly httpStatus: number;
    readonly retryable: boolean;
    constructor(code: AiErrorCode, message: string, options?: AiErrorOptions);
}
export declare class AiProviderError extends AiError {
    constructor(code: AiErrorCode, message: string, options?: AiErrorOptions);
}
export declare class AiInputError extends AiError {
    constructor(message: string);
}
export declare class AiOutputError extends AiError {
    constructor(message: string);
}
