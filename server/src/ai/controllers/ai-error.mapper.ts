import {
  BadGatewayException,
  HttpException,
  HttpStatus,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AiError } from '../provider/ai-provider.error';

/**
 * Maps normalized AI failures onto HTTP responses.
 *
 * - 402 `insufficient_credits` → HTTP 402 with the provider's message so the
 *   client can show that the AI account is out of credits.
 * - invalid input → 422 (rejected before any provider call).
 * - invalid model output → 502.
 * - everything else (not configured, timeout, rate limit, unavailable,
 *   malformed upstream envelope) → 503.
 */
export function toAiHttpException(error: unknown): HttpException {
  if (error instanceof HttpException) {
    return error;
  }
  if (error instanceof AiError) {
    const body = { code: error.code, message: error.message };
    switch (error.httpStatus) {
      case 402:
        return new HttpException(body, HttpStatus.PAYMENT_REQUIRED);
      case 422:
        return new UnprocessableEntityException(body);
      case 502:
        return new BadGatewayException(body);
      default:
        return new ServiceUnavailableException(body);
    }
  }
  return new ServiceUnavailableException({
    code: 'ai_unavailable',
    message: 'AI service is unavailable',
  });
}
