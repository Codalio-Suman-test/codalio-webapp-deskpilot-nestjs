"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const rhino_nestjs_1 = require("@rhino-dev/rhino-nestjs");
const rhino_setup_1 = require("./rhino.setup");
const HealthController_1 = require("./controllers/HealthController");
const ai_module_1 = require("./ai/ai.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            HealthController_1.HealthModule,
            ai_module_1.AiModule,
            rhino_nestjs_1.RhinoModule.forRoot(rhino_setup_1.rhinoConfig, {
                registerControllers: true,
                autoAuthGuard: true,
                autoMembershipGuard: true,
                autoPolicyGuard: true,
                autoRouteGroupMiddleware: true,
                autoTenantMiddleware: false,
            }),
        ],
        providers: [{ provide: core_1.APP_INTERCEPTOR, useClass: rhino_nestjs_1.ResponseInterceptor }],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map