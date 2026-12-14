"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const ai_config_service_1 = require("./ai-config.service");
const automated_ticket_categorization_service_1 = require("./capabilities/automated-ticket-categorization.service");
const first_response_reply_drafting_service_1 = require("./capabilities/first-response-reply-drafting.service");
const system_ai_controller_1 = require("./controllers/system-ai.controller");
const ticket_ai_controller_1 = require("./controllers/ticket-ai.controller");
const prompt_file_service_1 = require("./prompt/prompt-file.service");
const openai_compatible_provider_1 = require("./provider/openai-compatible.provider");
const ai_provider_types_1 = require("./provider/ai-provider.types");
const ticket_ai_service_1 = require("./ticket-ai.service");
const structured_output_validator_1 = require("./validation/structured-output.validator");
let AiModule = class AiModule {
};
exports.AiModule = AiModule;
exports.AiModule = AiModule = __decorate([
    (0, common_1.Module)({
        imports: [config_1.ConfigModule],
        controllers: [ticket_ai_controller_1.TicketAiController, system_ai_controller_1.SystemAiController],
        providers: [
            ai_config_service_1.AiConfigService,
            prompt_file_service_1.PromptFileService,
            structured_output_validator_1.StructuredOutputValidator,
            { provide: ai_provider_types_1.AI_PROVIDER, useClass: openai_compatible_provider_1.OpenAiCompatibleProvider },
            automated_ticket_categorization_service_1.AutomatedTicketCategorizationService,
            first_response_reply_drafting_service_1.FirstResponseReplyDraftingService,
            ticket_ai_service_1.TicketAiService,
        ],
        exports: [
            ai_provider_types_1.AI_PROVIDER,
            ai_config_service_1.AiConfigService,
            prompt_file_service_1.PromptFileService,
            structured_output_validator_1.StructuredOutputValidator,
            automated_ticket_categorization_service_1.AutomatedTicketCategorizationService,
            first_response_reply_drafting_service_1.FirstResponseReplyDraftingService,
            ticket_ai_service_1.TicketAiService,
        ],
    })
], AiModule);
//# sourceMappingURL=ai.module.js.map