"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toAiHttpException = toAiHttpException;
const common_1 = require("@nestjs/common");
const ai_provider_error_1 = require("../provider/ai-provider.error");
function toAiHttpException(error) {
    if (error instanceof common_1.HttpException) {
        return error;
    }
    if (error instanceof ai_provider_error_1.AiError) {
        const body = { code: error.code, message: error.message };
        switch (error.httpStatus) {
            case 402:
                return new common_1.HttpException(body, common_1.HttpStatus.PAYMENT_REQUIRED);
            case 422:
                return new common_1.UnprocessableEntityException(body);
            case 502:
                return new common_1.BadGatewayException(body);
            default:
                return new common_1.ServiceUnavailableException(body);
        }
    }
    return new common_1.ServiceUnavailableException({
        code: 'ai_unavailable',
        message: 'AI service is unavailable',
    });
}
//# sourceMappingURL=ai-error.mapper.js.map