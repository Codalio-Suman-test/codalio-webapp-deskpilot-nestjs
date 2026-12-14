import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiConfigService } from './ai-config.service';
import { AutomatedTicketCategorizationService } from './capabilities/automated-ticket-categorization.service';
import { FirstResponseReplyDraftingService } from './capabilities/first-response-reply-drafting.service';
import { SystemAiController } from './controllers/system-ai.controller';
import { TicketAiController } from './controllers/ticket-ai.controller';
import { PromptFileService } from './prompt/prompt-file.service';
import { OpenAiCompatibleProvider } from './provider/openai-compatible.provider';
import { AI_PROVIDER } from './provider/ai-provider.types';
import { TicketAiService } from './ticket-ai.service';
import { StructuredOutputValidator } from './validation/structured-output.validator';

/**
 * In-app AI integration module.
 *
 * The concrete provider is bound to `AI_PROVIDER` behind the shared
 * `AiProvider` interface, so tests can override the token with a fake and
 * production always goes through the environment-configured OpenAI-compatible
 * endpoint. `ResourceScopeService` comes from the global RhinoModule.
 */
@Module({
  imports: [ConfigModule],
  controllers: [TicketAiController, SystemAiController],
  providers: [
    AiConfigService,
    PromptFileService,
    StructuredOutputValidator,
    { provide: AI_PROVIDER, useClass: OpenAiCompatibleProvider },
    AutomatedTicketCategorizationService,
    FirstResponseReplyDraftingService,
    TicketAiService,
  ],
  exports: [
    AI_PROVIDER,
    AiConfigService,
    PromptFileService,
    StructuredOutputValidator,
    AutomatedTicketCategorizationService,
    FirstResponseReplyDraftingService,
    TicketAiService,
  ],
})
export class AiModule {}
