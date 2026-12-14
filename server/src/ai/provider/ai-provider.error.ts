/**
 * Normalized provider / capability error codes.
 *
 * `insufficient_credits` is deliberately its own code: an HTTP 402 with
 * `error.code == "insufficient_credits"` from the AI endpoint must never be
 * retried and its message must be surfaced to the caller verbatim so the app
 * can tell the user the account is out of credits.
 */
export type AiErrorCode =
  | 'ai_not_configured'
  | 'insufficient_credits'
  | 'timeout'
  | 'rate_limited'
  | 'auth_failed'
  | 'unavailable'
  | 'request_rejected'
  | 'invalid_response'
  | 'invalid_output'
  | 'invalid_input';

export interface AiErrorOptions {
  /** HTTP status the controller should surface for this failure. */
  httpStatus?: number;
  /** Whether a caller could retry the same request later. */
  retryable?: boolean;
  cause?: unknown;
}

export class AiError extends Error {
  readonly code: AiErrorCode;
  readonly httpStatus: number;
  readonly retryable: boolean;

  constructor(
    code: AiErrorCode,
    message: string,
    options: AiErrorOptions = {},
  ) {
    super(message);
    this.name = 'AiError';
    this.code = code;
    this.httpStatus = options.httpStatus ?? 503;
    this.retryable = options.retryable ?? false;
    if (options.cause !== undefined) {
      (this as { cause?: unknown }).cause = options.cause;
    }
  }
}

/** Provider-boundary failure (network, upstream status, malformed envelope). */
export class AiProviderError extends AiError {
  constructor(
    code: AiErrorCode,
    message: string,
    options: AiErrorOptions = {},
  ) {
    super(code, message, options);
    this.name = 'AiProviderError';
  }
}

/** Input the capability needs is empty or missing — reject before any provider call. */
export class AiInputError extends AiError {
  constructor(message: string) {
    super('invalid_input', message, { httpStatus: 422, retryable: false });
    this.name = 'AiInputError';
  }
}

/** Provider output failed JSON parsing, schema validation or guardrail checks. */
export class AiOutputError extends AiError {
  constructor(message: string) {
    super('invalid_output', message, { httpStatus: 502, retryable: false });
    this.name = 'AiOutputError';
  }
}
