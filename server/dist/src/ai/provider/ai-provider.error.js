"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiOutputError = exports.AiInputError = exports.AiProviderError = exports.AiError = void 0;
class AiError extends Error {
    code;
    httpStatus;
    retryable;
    constructor(code, message, options = {}) {
        super(message);
        this.name = 'AiError';
        this.code = code;
        this.httpStatus = options.httpStatus ?? 503;
        this.retryable = options.retryable ?? false;
        if (options.cause !== undefined) {
            this.cause = options.cause;
        }
    }
}
exports.AiError = AiError;
class AiProviderError extends AiError {
    constructor(code, message, options = {}) {
        super(code, message, options);
        this.name = 'AiProviderError';
    }
}
exports.AiProviderError = AiProviderError;
class AiInputError extends AiError {
    constructor(message) {
        super('invalid_input', message, { httpStatus: 422, retryable: false });
        this.name = 'AiInputError';
    }
}
exports.AiInputError = AiInputError;
class AiOutputError extends AiError {
    constructor(message) {
        super('invalid_output', message, { httpStatus: 502, retryable: false });
        this.name = 'AiOutputError';
    }
}
exports.AiOutputError = AiOutputError;
//# sourceMappingURL=ai-provider.error.js.map