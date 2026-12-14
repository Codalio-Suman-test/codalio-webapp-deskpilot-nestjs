import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureDeskPilotApp } from './bootstrap';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureDeskPilotApp(app);
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? process.env.API_PORT ?? 3000);
}
bootstrap();
