export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER',
  STORE_MANAGER = 'STORE_MANAGER',
  WAREHOUSE_OPERATOR = 'WAREHOUSE_OPERATOR',
}

export interface User {
  userId: string;
  email: string;
  role: UserRole;
  permissions: string[];
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryName: string;
  stockQuantity: number;
  images: string[];
  attributes: Record<string, any>;
  isAvailable: boolean;
  ratings: {
    average: number;
    count: number;
  };
  tags: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: string;
  sagaState: string;
  totalAmount: number;
  items: Array<{
    productId: string;
    sku: string;
    name: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
  shippingAddress: string;
  paymentMethod: string;
  transactionId?: string;
  reservationId?: string;
  createdAt: number;
}

export interface RevenueMetric {
  metricType: string;
  total: number;
  average: number;
  dataPoints: Array<{
    timestamp: number;
    label: string;
    value: number;
  }>;
}

export interface ServiceHealth {
  status: string;
  service: string;
  timestamp: string;
  sagaEngine?: string;
  webSocketGateway?: string;
  ledgerEngine?: string;
}
