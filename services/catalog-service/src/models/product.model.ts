export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  attributes: Record<string, string>; // e.g. { color: 'Blue', size: 'XL' }
  price: number;
  stockQuantity: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  description: string;
}

export interface ProductEntity {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: string;
  categoryName: string;
  stockQuantity: number;
  images: string[];
  attributes: Record<string, any>;
  variants: ProductVariant[];
  isAvailable: boolean;
  ratings: {
    average: number;
    count: number;
  };
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface CatalogFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  search?: string;
  tags?: string[];
}
