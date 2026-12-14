"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StructuredOutputValidator = void 0;
const common_1 = require("@nestjs/common");
const ajv_1 = __importDefault(require("ajv"));
const ai_provider_error_1 = require("../provider/ai-provider.error");
let StructuredOutputValidator = class StructuredOutputValidator {
    validate(schema, payload) {
        const validate = this.compile(schema);
        const valid = validate(payload) === true;
        if (valid) {
            return { valid: true, errors: [] };
        }
        const errors = (validate.errors ?? []).map((error) => {
            const location = error.instancePath || '/';
            return `${location} ${error.message ?? 'is invalid'}`.trim();
        });
        return { valid: false, errors };
    }
    assertValid(schema, payload) {
        const result = this.validate(schema, payload);
        if (!result.valid) {
            throw new ai_provider_error_1.AiOutputError(`AI output failed schema validation: ${result.errors
                .slice(0, 5)
                .join('; ')}`);
        }
    }
    compile(schema) {
        try {
            const ajv = new ajv_1.default({ allErrors: true, strict: false });
            return ajv.compile(schema);
        }
        catch (error) {
            throw new ai_provider_error_1.AiOutputError(`AI output schema is invalid: ${error?.message ?? 'compile error'}`);
        }
    }
};
exports.StructuredOutputValidator = StructuredOutputValidator;
exports.StructuredOutputValidator = StructuredOutputValidator = __decorate([
    (0, common_1.Injectable)()
], StructuredOutputValidator);
//# sourceMappingURL=structured-output.validator.js.map