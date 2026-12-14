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
var TicketAiController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketAiController = void 0;
const common_1 = require("@nestjs/common");
const ticket_ai_service_1 = require("../ticket-ai.service");
const ai_error_mapper_1 = require("./ai-error.mapper");
const ai_request_context_1 = require("./ai-request-context");
let TicketAiController = TicketAiController_1 = class TicketAiController {
    ticketAi;
    logger = new common_1.Logger(TicketAiController_1.name);
    constructor(ticketAi) {
        this.ticketAi = ticketAi;
    }
    async status(id, req) {
        return this.handle(async () => {
            const ctx = (0, ai_request_context_1.requireAgentContext)(req, 'tickets.show');
            return this.ticketAi.getStatus(ctx, (0, ai_request_context_1.parseTicketId)(id));
        });
    }
    async retry(id, req) {
        return this.handle(async () => {
            const ctx = (0, ai_request_context_1.requireAgentContext)(req, 'tickets.update');
            return this.ticketAi.retry(ctx, (0, ai_request_context_1.parseTicketId)(id));
        });
    }
    async applyCategory(id, body, req) {
        return this.handle(async () => {
            const ctx = (0, ai_request_context_1.requireAgentContext)(req, 'tickets.update');
            return this.ticketAi.applyCategory(ctx, (0, ai_request_context_1.parseTicketId)(id), body);
        });
    }
    async handle(work) {
        try {
            return await work();
        }
        catch (error) {
            const httpError = (0, ai_error_mapper_1.toAiHttpException)(error);
            if (httpError.getStatus() >= 500) {
                this.logger.error(`Ticket AI request failed (${httpError.getStatus()}): ${httpError.message}`);
            }
            throw httpError;
        }
    }
};
exports.TicketAiController = TicketAiController;
__decorate([
    (0, common_1.Get)('status'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TicketAiController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('retry'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TicketAiController.prototype, "retry", null);
__decorate([
    (0, common_1.Post)('apply-category'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], TicketAiController.prototype, "applyCategory", null);
exports.TicketAiController = TicketAiController = TicketAiController_1 = __decorate([
    (0, common_1.Controller)('tickets/:id/ai'),
    __metadata("design:paramtypes", [ticket_ai_service_1.TicketAiService])
], TicketAiController);
//# sourceMappingURL=ticket-ai.controller.js.map