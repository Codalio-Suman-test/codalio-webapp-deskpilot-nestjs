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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SystemAiController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SystemAiController = void 0;
const common_1 = require("@nestjs/common");
const ticket_ai_service_1 = require("../ticket-ai.service");
const ai_error_mapper_1 = require("./ai-error.mapper");
const ai_request_context_1 = require("./ai-request-context");
let SystemAiController = SystemAiController_1 = class SystemAiController {
    ticketAi;
    logger = new common_1.Logger(SystemAiController_1.name);
    constructor(ticketAi) {
        this.ticketAi = ticketAi;
    }
    async aiStatus(req) {
        try {
            const ctx = (0, ai_request_context_1.requireAdminContext)(req);
            return await this.ticketAi.getSystemStatus(ctx);
        }
        catch (error) {
            const httpError = (0, ai_error_mapper_1.toAiHttpException)(error);
            if (httpError.getStatus() >= 500) {
                this.logger.error(`AI diagnostics request failed (${httpError.getStatus()}): ${httpError.message}`);
            }
            throw httpError;
        }
    }
};
exports.SystemAiController = SystemAiController;
__decorate([
    (0, common_1.Get)('ai-status'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], SystemAiController.prototype, "aiStatus", null);
exports.SystemAiController = SystemAiController = SystemAiController_1 = __decorate([
    (0, common_1.Controller)('system'),
    __metadata("design:paramtypes", [ticket_ai_service_1.TicketAiService])
], SystemAiController);
//# sourceMappingURL=system-ai.controller.js.map