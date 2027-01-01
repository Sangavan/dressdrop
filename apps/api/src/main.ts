import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All routes start with /api  (e.g. /api/products)
  app.setGlobalPrefix('api');

  // Which WEBSITES may call this API from a browser.
  // CORS_ORIGINS="https://a.com,https://b.com"  (not set = allow all, for local dev)
  // Phone apps don't use CORS, so they always work.
  const allowedOrigins = process.env.CORS_ORIGINS?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true,
  });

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