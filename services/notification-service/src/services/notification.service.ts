import { NotificationRecord, NotificationChannel } from '../models/notification.model';
import { Logger } from '../../../../packages/common/logger';
import { EventSubscriber, EventTopic, BaseEvent } from '../../../../packages/common/events';

export class NotificationService {
  private logger = new Logger('NotificationService');
  private notifications: NotificationRecord[] = [];

  constructor(private eventSubscriber: EventSubscriber) {
    this.registerEventSubscriptions();
  }

  private registerEventSubscriptions() {
    // Listen for Order Created Events
    this.eventSubscriber.subscribe(EventTopic.ORDER_CREATED, async (event: BaseEvent) => {
      this.logger.info(`Received ORDER_CREATED event for Order ${event.payload.orderId}. Dispatching email notification...`);
      await this.sendNotification(
        event.payload.userId,
        'EMAIL',
        'order_confirmation',
        `Order Confirmed: #${event.payload.orderId}`,
        `Thank you for your purchase! Total amount: $${event.payload.totalAmount}`
      );
    });

    // Listen for Payment Processed Events
    this.eventSubscriber.subscribe(EventTopic.PAYMENT_PROCESSED, async (event: BaseEvent) => {
      this.logger.info(`Received PAYMENT_PROCESSED event. Dispatching SMS notification...`);
      await this.sendNotification(
        event.payload.userId,
        'SMS',
        'payment_receipt',
        'Payment Receipt',
        `Payment of $${event.payload.amount} for Order #${event.payload.orderId} was successful.`
      );
    });

    // Listen for Stock Depleted Alerts
    this.eventSubscriber.subscribe(EventTopic.STOCK_DEPLETED, async (event: BaseEvent) => {
      this.logger.warn(`Received STOCK_DEPLETED alert for product ${event.payload.productId}. Notifying warehouse team...`);
      await this.sendNotification(
        'group_warehouse_operators',
        'WEBSOCKET',
        'stock_alert',
        'Low Stock Warning',
        `Product ${event.payload.productId} has reached 0 stock availability!`
      );
    });
  }

  async sendNotification(
    recipientId: string,
    channel: NotificationChannel,
    templateId: string,
    subject: string,
    body: string
  ): Promise<NotificationRecord> {
    const record: NotificationRecord = {
      id: `notif_${Math.random().toString(36).substring(2, 11)}`,
      recipientId,
      channel,
      templateId,
      subject,
      body,
      status: 'SENT',
      sentAt: Date.now(),
      createdAt: Date.now()
    };

    this.notifications.push(record);
    this.logger.info(`[Notification Delivered] Channel: ${channel} | Recipient: ${recipientId} | Subject: "${subject}"`);
    return record;
  }

  async getRecipientNotifications(recipientId: string): Promise<NotificationRecord[]> {
    return this.notifications.filter(n => n.recipientId === recipientId);
  }

  async getAllNotifications(): Promise<NotificationRecord[]> {
    return this.notifications;
  }
}
