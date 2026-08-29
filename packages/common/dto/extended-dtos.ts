import { UserRole, OrderStatus, SagaState } from './index';

export interface AuditContext {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  ipAddress: string;
  userAgent: string;
  originRegion: string;
  deviceFingerprint: string;
}

export interface SecuritySession {
  sessionId: string;
  userId: string;
  role: UserRole;
  issuedAt: number;
  expiresAt: number;
  ipAddress: string;
  isMfaVerified: boolean;
  refreshTokenHash: string;
}

export interface CustomerBillingAddress {
  streetLine1: string;
  streetLine2?: string;
  city: string;
  stateProvince: string;
  postalCode: string;
  countryCode: string;
  isDefault: boolean;
}

export interface CustomerShippingMethod {
  id: string;
  name: string;
  carrier: 'FEDEX' | 'UPS' | 'DHL' | 'USPS';
  estimatedDays: number;
  cost: number;
  trackingNumber?: string;
}

export interface CouponDiscount {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  validFrom: number;
  validUntil: number;
  usageLimit: number;
  currentUsageCount: number;
}

export interface InventoryLocationDetails {
  warehouseId: string;
  zone: string;
  aisle: string;
  rack: string;
  shelf: string;
  bin: string;
}

export interface ProductAttributeMatrix {
  color?: string[];
  size?: string[];
  material?: string[];
  weightKg?: number;
  dimensionsCm?: {
    length: number;
    width: number;
    height: number;
  };
}

export interface OrderFinancialSummary {
  subtotal: number;
  taxAmount: number;
  shippingFee: number;
  discountAmount: number;
  grandTotal: number;
  currency: string;
}

export interface SagaStepEvent {
  sagaId: string;
  orderId: string;
  stepName: string;
  state: SagaState;
  attemptNumber: number;
  timestamp: number;
  payload: Record<string, any>;
  errorMessage?: string;
}

export interface NotificationMessageTemplate {
  templateId: string;
  channel: 'EMAIL' | 'SMS' | 'WEBSOCKET' | 'PUSH';
  locale: string;
  subjectTemplate: string;
  bodyTemplate: string;
  variablesRequired: string[];
}

export interface TimeseriesAnalyticsAggregate {
  bucketStartTime: number;
  bucketEndTime: number;
  metricName: string;
  count: number;
  sum: number;
  min: number;
  max: number;
  average: number;
  percentile95: number;
  percentile99: number;
}
