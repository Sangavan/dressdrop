import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { UpdateStockDto } from './dto/update-stock.dto.js';

// What to include when returning ONE full product
const productDetails = {
  category: true,
  festival: true,
  images: { orderBy: { position: 'asc' } },
  stock: { orderBy: { size: 'asc' } },
} satisfies Prisma.ProductInclude;

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(private readonly prisma: PrismaService) {}

  // GET /products  → New Arrivals list with filters + pages
  async findAll(query: QueryProductsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const where: Prisma.ProductWhereInput = { isActive: true };

    if (query.category) {
      where.category = { slug: query.category };
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { code: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          images: { orderBy: { position: 'asc' }, take: 1 },
          stock: { orderBy: { size: 'asc' } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // GET /products/:id  → one dress, full details
  async findOne(id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, isActive: true },
      include: productDetails,
    });
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  // POST /products  → add a new dress with sizes + photos
  async create(dto: CreateProductDto) {
    await this.ensureCategoryExists(dto.categoryId);
    if (dto.festivalId) {
      await this.ensureFestivalExists(dto.festivalId);
    }

    const codeTaken = await this.prisma.product.findUnique({
      where: { code: dto.code },
    });
    if (codeTaken) {
      throw new ConflictException(`Product code "${dto.code}" is already used`);
    }

    const sizes = dto.stock.map((s) => s.size);
    if (new Set(sizes).size !== sizes.length) {
      throw new BadRequestException('Each size can appear only once in stock');
    }

    return this.prisma.product.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        color: dto.color,
        categoryId: dto.categoryId,
        festivalId: dto.festivalId,
        stock: {
          create: dto.stock.map((s) => ({ size: s.size, quantity: s.quantity })),
        },
        images: {
          create: (dto.imageUrls ?? []).map((url, index) => ({
            url,
            position: index,
          })),
        },
      },
      include: productDetails,
    });
  }

  // PATCH /products/:id  → edit details (detects price drops)
  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    if (dto.categoryId) {
      await this.ensureCategoryExists(dto.categoryId);
    }
    if (dto.festivalId) {
      await this.ensureFestivalExists(dto.festivalId);
    }

    let previousPrice = existing.previousPrice;
    let priceDropped = false;

    if (dto.price !== undefined && dto.price !== existing.price) {
      priceDropped = dto.price < existing.price;
      previousPrice = priceDropped ? existing.price : null;
    }

        const updated = await this.prisma.product.update({
          where: { id },
          data: {
            name: dto.name,
            description: dto.description,
            price: dto.price,
            color: dto.color,
            categoryId: dto.categoryId,
            festivalId: dto.festivalId,
            isActive: dto.isActive,
            previousPrice,
          },
          include: productDetails,
        });

    if (priceDropped) {
      // 🔔 Step 13: notify everyone who liked this dress
      this.logger.log(
        `💸 Price drop: ${updated.code} Rs.${existing.price} → Rs.${updated.price}`,
      );
    }

    return updated;
  }

  // PATCH /products/:id/stock  → "tap a size" quantity update
  async updateStock(id: string, dto: UpdateStockDto) {
    await this.ensureProductExists(id);

    return this.prisma.productStock.upsert({
      where: { productId_size: { productId: id, size: dto.size } },
      update: { quantity: dto.quantity },
      create: { productId: id, size: dto.size, quantity: dto.quantity },
    });
  }

  // DELETE /products/:id  → soft delete (hide, don't destroy)
  async remove(id: string) {
    await this.ensureProductExists(id);
    await this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
    return { message: 'Product hidden from the shop', id };
  }

  // ---------- helpers ----------
  private async ensureProductExists(id: string) {
    const found = await this.prisma.product.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) {
      throw new NotFoundException(`Product ${id} not found`);
    }
  }

  private async ensureCategoryExists(id: string) {
    const found = await this.prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) {
      throw new BadRequestException(`Category ${id} does not exist`);
    }
  }

  private async ensureFestivalExists(id: string) {
    const found = await this.prisma.festival.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!found) {
      throw new BadRequestException(`Festival ${id} does not exist`);
    }
  }
}
