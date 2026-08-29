import { ProductRepository } from '../repositories/product.repository';
import { CatalogFilter, ProductEntity } from '../models/product.model';
import { Logger } from '../../../../packages/common/logger';
import { EventPublisher, EventTopic } from '../../../../packages/common/events';

export class CatalogService {
  private logger = new Logger('CatalogService');
  private cache = new Map<string, { data: any; expiresAt: number }>();

  constructor(
    private productRepo: ProductRepository,
    private eventBus: EventPublisher
  ) {}

  async listProducts(filter: CatalogFilter) {
    const cacheKey = `catalog_list_${JSON.stringify(filter)}`;
    const cached = this.cache.get(cacheKey);

    if (cached && cached.expiresAt > Date.now()) {
      this.logger.debug(`Cache hit for catalog search: ${cacheKey}`);
      return cached.data;
    }

    const products = await this.productRepo.findAll(filter);
    
    // Store in Redis-like memory cache for 30s
    this.cache.set(cacheKey, { data: products, expiresAt: Date.now() + 30000 });

    return products;
  }

  async getProductById(id: string): Promise<ProductEntity> {
    const product = await this.productRepo.findById(id);
    if (!product) {
      throw new Error(`Product with ID ${id} not found.`);
    }
    return product;
  }

  async createProduct(productData: Omit<ProductEntity, 'id' | 'createdAt' | 'updatedAt'>) {
    const existingSku = await this.productRepo.findBySku(productData.sku);
    if (existingSku) {
      throw new Error(`Product with SKU ${productData.sku} already exists.`);
    }

    const product = await this.productRepo.create(productData);
    this.cache.clear(); // Invalidate catalog cache

    this.logger.info(`Product created: ${product.id} (${product.name})`);
    return product;
  }

  async updateStock(productId: string, delta: number, reason: string) {
    const result = await this.productRepo.updateStock(productId, delta);
    this.cache.clear();

    if (result.newStock === 0) {
      await this.eventBus.publish(EventTopic.STOCK_DEPLETED, {
        productId,
        reason,
        timestamp: Date.now()
      });
    }

    return result;
  }

  async getCategories() {
    return this.productRepo.getCategories();
  }
}
