import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureDeskPilotApp } from './bootstrap';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureDeskPilotApp(app);
  app.setGlobalPrefix('api');
  // Stop on SIGTERM: finish in-flight requests, then close Prisma.
  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 8080, '0.0.0.0');
}
bootstrap();
