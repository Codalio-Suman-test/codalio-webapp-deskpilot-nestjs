import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { RhinoModule, ResponseInterceptor } from '@rhino-dev/rhino-nestjs';
import { rhinoConfig } from './rhino.setup';
import { HealthModule } from './controllers/HealthController';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HealthModule,
    AiModule,
    RhinoModule.forRoot(rhinoConfig, {
      registerControllers: true,
      autoAuthGuard: true,
      autoMembershipGuard: true,
      autoPolicyGuard: true,
      autoRouteGroupMiddleware: true,
      autoTenantMiddleware: false,
    }),
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: ResponseInterceptor }],
})
export class AppModule {}
