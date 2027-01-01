import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    const products = await this.prisma.product.count();

    return {
      status: 'ok',
      database: 'connected',
      products,
      version: process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? 'dev',
    };
  }
}