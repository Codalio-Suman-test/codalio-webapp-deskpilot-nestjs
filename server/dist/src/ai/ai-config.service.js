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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiConfigService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let AiConfigService = class AiConfigService {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    baseUrl() {
        return this.read('APP_AI_BASE_URL');
    }
    apiKey() {
        return this.read('APP_AI_API_KEY');
    }
    model() {
        return this.read('APP_AI_MODEL');
    }
    isConfigured() {
        return Boolean(this.baseUrl() && this.apiKey() && this.model());
    }
    publicSummary() {
        const baseUrl = this.baseUrl();
        const apiKey = this.apiKey();
        const model = this.model();
        const configured = Boolean(baseUrl && apiKey && model);
        return {
            configured,
            mode: configured ? 'live' : 'unconfigured',
            model: configured ? model : null,
            base_url_configured: Boolean(baseUrl),
            api_key_configured: Boolean(apiKey),
        };
    }
    read(key) {
        const value = this.configService.get(key);
        return typeof value === 'string' ? value.trim() : '';
    }
};
exports.AiConfigService = AiConfigService;
exports.AiConfigService = AiConfigService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], AiConfigService);
//# sourceMappingURL=ai-config.service.js.map