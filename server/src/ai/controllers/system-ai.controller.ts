import { Controller, Get, HttpException, Logger, Req } from '@nestjs/common';
import { TicketAiService } from '../ticket-ai.service';
import { toAiHttpException } from './ai-error.mapper';
import { requireAdminContext } from './ai-request-context';

/**
 * AI operational diagnostics, served at the tenant-scoped route
 * `/api/:organization/system/ai-status`.
 *
 * Reports whether the AI provider is configured (never the key or URL),
 * database-queue depth for the organization and worker readiness. Admin only.
 */
@Controller('system')
export class SystemAiController {
  private readonly logger = new Logger(SystemAiController.name);

  constructor(private readonly ticketAi: TicketAiService) {}

  @Get('ai-status')
  async aiStatus(@Req() req: any) {
    try {
      const ctx = requireAdminContext(req);
      return await this.ticketAi.getSystemStatus(ctx);
    } catch (error) {
      const httpError: HttpException = toAiHttpException(error);
      if (httpError.getStatus() >= 500) {
        this.logger.error(
          `AI diagnostics request failed (${httpError.getStatus()}): ${httpError.message}`,
        );
      }
      throw httpError;
    }
  }
}
