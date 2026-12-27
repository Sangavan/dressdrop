import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // All routes start with /api  (e.g. /api/products)
  app.setGlobalPrefix('api');

  // Allow the web and mobile apps to call this API
  app.enableCors();

  // Check every incoming request against its DTO
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 DressDrop API running on http://localhost:${port}/api`);
}
void bootstrap();