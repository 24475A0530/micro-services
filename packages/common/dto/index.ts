export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    details: any;
  };
  timestamp: string;
  correlationId?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  CUSTOMER = 'CUSTOMER',
  STORE_MANAGER = 'STORE_MANAGER',
  WAREHOUSE_OPERATOR = 'WAREHOUSE_OPERATOR',
  ANALYTICS_VIEWER = 'ANALYTICS_VIEWER',
}

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
  permissions: string[];
}

export enum OrderStatus {
  CREATED = 'CREATED',
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PAYMENT_COMPLETED = 'PAYMENT_COMPLETED',
  STOCK_RESERVED = 'STOCK_RESERVED',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  FAILED = 'FAILED',
}

export enum SagaState {
  STARTED = 'STARTED',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  INVENTORY_PENDING = 'INVENTORY_PENDING',
  INVENTORY_SUCCESS = 'INVENTORY_SUCCESS',
  INVENTORY_FAILED = 'INVENTORY_FAILED',
  COMPLETED = 'COMPLETED',
  COMPENSATING = 'COMPENSATING',
  ROLLBACK_COMPLETE = 'ROLLBACK_COMPLETE',
}
