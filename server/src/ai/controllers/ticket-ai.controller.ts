import {
  Body,
  Controller,
  Get,
  HttpCode,
  Logger,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { TicketAiService } from '../ticket-ai.service';
import { toAiHttpException } from './ai-error.mapper';
import { parseTicketId, requireAgentContext } from './ai-request-context';

/**
 * Declared AI capability endpoints for a ticket, served at the tenant-scoped
 * route `/api/:organization/tickets/:id/ai/...` (the tenant route rewrite
 * drops the organization segment and attaches `req.organization`).
 *
 * Only agents and administrators may read or trigger AI triage: drafts are
 * internal, human-in-the-loop agent-assist artifacts and are never exposed to
 * customers.
 */
@Controller('tickets/:id/ai')
export class TicketAiController {
  private readonly logger = new Logger(TicketAiController.name);

  constructor(private readonly ticketAi: TicketAiService) {}

  @Get('status')
  async status(@Param('id') id: string, @Req() req: any) {
    return this.handle(async () => {
      const ctx = requireAgentContext(req, 'tickets.show');
      return this.ticketAi.getStatus(ctx, parseTicketId(id));
    });
  }

  @Post('retry')
  @HttpCode(200)
  async retry(@Param('id') id: string, @Req() req: any) {
    return this.handle(async () => {
      const ctx = requireAgentContext(req, 'tickets.update');
      return this.ticketAi.retry(ctx, parseTicketId(id));
    });
  }

  @Post('apply-category')
  @HttpCode(200)
  async applyCategory(
    @Param('id') id: string,
    @Body() body: unknown,
    @Req() req: any,
  ) {
    return this.handle(async () => {
      const ctx = requireAgentContext(req, 'tickets.update');
      return this.ticketAi.applyCategory(ctx, parseTicketId(id), body);
    });
  }

  private async handle<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      const httpError = toAiHttpException(error);
      if (httpError.getStatus() >= 500) {
        this.logger.error(
          `Ticket AI request failed (${httpError.getStatus()}): ${httpError.message}`,
        );
      }
      throw httpError;
    }
  }
}
