import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // All routes start with /api  (e.g. /api/products)
  app.setGlobalPrefix('api');

  // Allow the web and mobile apps to call this API
  app.enableCors();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`🚀 DressDrop API running on http://localhost:${port}/api`);
}
bootstrap();