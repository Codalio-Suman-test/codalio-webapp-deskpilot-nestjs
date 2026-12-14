"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const bootstrap_1 = require("./bootstrap");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    (0, bootstrap_1.configureDeskPilotApp)(app);
    app.setGlobalPrefix('api');
    await app.listen(process.env.PORT ?? process.env.API_PORT ?? 3000);
}
bootstrap();
//# sourceMappingURL=main.js.map