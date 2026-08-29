export enum EventTopic {
  USER_REGISTERED = 'user.registered',
  USER_LOGGED_IN = 'user.logged_in',
  ORDER_CREATED = 'order.created',
  ORDER_CANCELLED = 'order.cancelled',
  ORDER_COMPLETED = 'order.completed',
  PAYMENT_PROCESSED = 'payment.processed',
  PAYMENT_FAILED = 'payment.failed',
  STOCK_RESERVED = 'stock.reserved',
  STOCK_RELEASED = 'stock.released',
  STOCK_DEPLETED = 'stock.depleted',
  NOTIFICATION_REQUESTED = 'notification.requested',
  ANALYTICS_METRIC_LOGGED = 'analytics.metric_logged'
}

export interface BaseEvent<T = any> {
  eventId: string;
  topic: EventTopic;
  sourceService: string;
  timestamp: number;
  correlationId: string;
  payload: T;
}

export interface UserRegisteredPayload {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface OrderCreatedPayload {
  orderId: string;
  userId: string;
  totalAmount: number;
  items: Array<{
    productId: string;
    sku: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress: string;
}

export interface PaymentProcessedPayload {
  transactionId: string;
  orderId: string;
  userId: string;
  amount: number;
  status: 'SUCCESS' | 'FAILED';
  paymentMethod: string;
  errorMessage?: string;
}

export interface StockReservedPayload {
  reservationId: string;
  orderId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  status: 'RESERVED' | 'FAILED';
}

export interface EventPublisher {
  publish<T>(topic: EventTopic, payload: T, correlationId?: string): Promise<void>;
}

export interface EventSubscriber {
  subscribe<T>(topic: EventTopic, handler: (event: BaseEvent<T>) => Promise<void>): void;
}

export class InMemoryEventBus implements EventPublisher, EventSubscriber {
  private handlers = new Map<EventTopic, Array<(event: BaseEvent) => Promise<void>>>();

  async publish<T>(topic: EventTopic, payload: T, correlationId: string = `corr_${Date.now()}`): Promise<void> {
    const event: BaseEvent<T> = {
      eventId: `evt_${Math.random().toString(36).substring(2, 11)}`,
      topic,
      sourceService: 'microservice-node',
      timestamp: Date.now(),
      correlationId,
      payload
    };

    const subscribers = this.handlers.get(topic) || [];
    for (const handler of subscribers) {
      try {
        await handler(event);
      } catch (err) {
        console.error(`[EventBus Error] Failed to process event ${topic}:`, err);
      }
    }
  }

  subscribe<T>(topic: EventTopic, handler: (event: BaseEvent<T>) => Promise<void>): void {
    if (!this.handlers.has(topic)) {
      this.handlers.set(topic, []);
    }
    this.handlers.get(topic)!.push(handler as any);
  }
}
