import { Injectable, Logger, NotFoundException, Inject } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ProductsRepository, Product } from './products.repository';
import { CacheTTL } from 'src/config/cach-ttl.config';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);
  private readonly TTL = 60000; // 60 seconds in ms

  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async findById(id: number): Promise<Product> {
  const cacheKey = `product:${id}`;

  const cached = await this.cacheManager.get<Product>(cacheKey);
  if (cached) {
    this.logger.log(`✅ Cache HIT for product ${id}`);
    return cached;
  }

  this.logger.log(`❌ Cache MISS for product ${id}`);
  const product = await this.productsRepository.findById(id);
  if (!product) throw new NotFoundException(`Product ${id} not found`);

  // Use tiered TTL based on data type
  await this.cacheManager.set(cacheKey, product, CacheTTL.PRODUCT_DETAILS);

  return product;
}

  async findAll(): Promise<Product[]> {
    const cacheKey = 'products:all';

    const cached = await this.cacheManager.get<Product[]>(cacheKey);
    if (cached) {
      this.logger.log('✅ Cache HIT for all products');
      return cached;
    }

    this.logger.log('❌ Cache MISS for all products');
    const products = await this.productsRepository.findAll();

    await this.cacheManager.set(cacheKey, products, this.TTL);
    this.logger.log('📦 Cached all products');

    return products;
  }

  async update(id: number, data: Partial<Product>): Promise<Product> {
    // Step 1: Write to DB first
    const updated = await this.productsRepository.update(id, data);
    if (!updated) throw new NotFoundException(`Product ${id} not found`);

    // Step 2: Invalidate affected cache keys
    await this.cacheManager.del(`product:${id}`);
    await this.cacheManager.del('products:all');
    this.logger.log(`🗑️  Cache invalidated for product ${id} and products:all`);

    return updated;
  }
}