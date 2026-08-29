import { ProductRepository } from './repositories/product.repository';
import { CatalogService } from './services/catalog.service';
import { InMemoryEventBus } from '../../../packages/common/events';

describe('CatalogService Unit Tests', () => {
  let productRepo: ProductRepository;
  let eventBus: InMemoryEventBus;
  let catalogService: CatalogService;

  beforeEach(() => {
    productRepo = new ProductRepository();
    eventBus = new InMemoryEventBus();
    catalogService = new CatalogService(productRepo, eventBus);
  });

  test('should list seeded products', async () => {
    const products = await catalogService.listProducts({});
    expect(products.length).toBeGreaterThan(0);
  });

  test('should find product by ID', async () => {
    const product = await catalogService.getProductById('prod_macbook_pro_16');
    expect(product.sku).toBe('MBP-16-M3-001');
    expect(product.price).toBe(2499.99);
  });

  test('should update product stock correctly', async () => {
    const result = await catalogService.updateStock('prod_macbook_pro_16', -5, 'Order deduction');
    expect(result.success).toBe(true);
    expect(result.newStock).toBe(40);
  });
});
