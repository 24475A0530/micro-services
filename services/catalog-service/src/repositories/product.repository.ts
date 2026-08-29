import { ProductEntity, CatalogFilter, ProductCategory } from '../models/product.model';

export class ProductRepository {
  private products = new Map<string, ProductEntity>();
  private categories = new Map<string, ProductCategory>();

  constructor() {
    this.seedDefaultCatalog();
  }

  private seedDefaultCatalog() {
    const electronicsCat: ProductCategory = {
      id: 'cat_electronics',
      name: 'Electronics & Gadgets',
      slug: 'electronics',
      description: 'High-tech electronics, laptops, phones and accessories'
    };

    const apparelCat: ProductCategory = {
      id: 'cat_apparel',
      name: 'Fashion & Apparel',
      slug: 'apparel',
      description: 'Modern clothing, shoes, and luxury items'
    };

    this.categories.set(electronicsCat.id, electronicsCat);
    this.categories.set(apparelCat.id, apparelCat);

    const initialProducts: ProductEntity[] = [
      {
        id: 'prod_macbook_pro_16',
        sku: 'MBP-16-M3-001',
        name: 'OmniBook Pro 16" M3 Max',
        slug: 'omnibook-pro-16',
        description: 'Ultimate power station laptop with 36GB RAM and 1TB SSD.',
        price: 2499.99,
        categoryId: electronicsCat.id,
        categoryName: electronicsCat.name,
        stockQuantity: 45,
        images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8'],
        attributes: { RAM: '36GB', Storage: '1TB SSD', Color: 'Space Black' },
        variants: [],
        isAvailable: true,
        ratings: { average: 4.9, count: 128 },
        tags: ['laptop', 'developer', 'apple', 'flagship'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'prod_headset_noise_cancelling',
        sku: 'AUD-NC-700',
        name: 'OmniSound Active Noise-Cancelling Headphones',
        slug: 'omnisound-nc-headphones',
        description: 'Immersive spatial audio with 40-hour battery life and Bluetooth 5.3.',
        price: 349.99,
        categoryId: electronicsCat.id,
        categoryName: electronicsCat.name,
        stockQuantity: 120,
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e'],
        attributes: { BatteryLife: '40 hours', Connectivity: 'Wireless' },
        variants: [],
        isAvailable: true,
        ratings: { average: 4.7, count: 89 },
        tags: ['audio', 'wireless', 'headphones'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'prod_smartwatch_v2',
        sku: 'WTR-SMART-002',
        name: 'OmniPulse Ultra Fitness Smartwatch',
        slug: 'omnipulse-ultra-watch',
        description: 'Titanium case, ECG monitor, dual-frequency GPS, and 100m water resistance.',
        price: 499.99,
        categoryId: electronicsCat.id,
        categoryName: electronicsCat.name,
        stockQuantity: 80,
        images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30'],
        attributes: { CaseMaterial: 'Titanium', WaterResistance: '100m' },
        variants: [],
        isAvailable: true,
        ratings: { average: 4.8, count: 210 },
        tags: ['watch', 'fitness', 'smartwatch'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'prod_leather_jacket_classic',
        sku: 'APP-JKT-LTH-01',
        name: 'OmniStyle Handcrafted Genuine Leather Jacket',
        slug: 'omnistyle-leather-jacket',
        description: '100% lambskin leather jacket with premium metal zippers.',
        price: 299.99,
        categoryId: apparelCat.id,
        categoryName: apparelCat.name,
        stockQuantity: 30,
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5'],
        attributes: { Material: 'Lambskin Leather', Style: 'Biker' },
        variants: [],
        isAvailable: true,
        ratings: { average: 4.6, count: 45 },
        tags: ['jacket', 'leather', 'fashion'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ];

    for (const prod of initialProducts) {
      this.products.set(prod.id, prod);
    }
  }

  async findById(id: string): Promise<ProductEntity | null> {
    return this.products.get(id) || null;
  }

  async findBySku(sku: string): Promise<ProductEntity | null> {
    for (const prod of this.products.values()) {
      if (prod.sku === sku) return prod;
    }
    return null;
  }

  async findAll(filter: CatalogFilter = {}): Promise<ProductEntity[]> {
    let result = Array.from(this.products.values());

    if (filter.category) {
      result = result.filter(p => p.categoryId === filter.category || p.categoryName.toLowerCase().includes(filter.category!.toLowerCase()));
    }
    if (filter.minPrice !== undefined) {
      result = result.filter(p => p.price >= filter.minPrice!);
    }
    if (filter.maxPrice !== undefined) {
      result = result.filter(p => p.price <= filter.maxPrice!);
    }
    if (filter.inStock) {
      result = result.filter(p => p.stockQuantity > 0 && p.isAvailable);
    }
    if (filter.search) {
      const query = filter.search.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query)
      );
    }

    return result;
  }

  async create(product: Omit<ProductEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<ProductEntity> {
    const newProduct: ProductEntity = {
      ...product,
      id: `prod_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.products.set(newProduct.id, newProduct);
    return newProduct;
  }

  async updateStock(productId: string, delta: number): Promise<{ success: boolean; newStock: number }> {
    const product = await this.findById(productId);
    if (!product) return { success: false, newStock: 0 };

    const newStock = Math.max(0, product.stockQuantity + delta);
    product.stockQuantity = newStock;
    product.isAvailable = newStock > 0;
    product.updatedAt = Date.now();
    this.products.set(productId, product);

    return { success: true, newStock };
  }

  async getCategories(): Promise<ProductCategory[]> {
    return Array.from(this.categories.values());
  }
}
