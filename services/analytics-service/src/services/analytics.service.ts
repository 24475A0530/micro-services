import { AnalyticsRepository } from '../repositories/analytics.repository';
import { Logger } from '../../../../packages/common/logger';
import { EventSubscriber, EventTopic, BaseEvent } from '../../../../packages/common/events';

export class AnalyticsService {
  private logger = new Logger('AnalyticsService');

  constructor(
    private analyticsRepo: AnalyticsRepository,
    private eventSubscriber: EventSubscriber
  ) {
    this.registerEventMonitors();
  }

  private registerEventMonitors() {
    this.eventSubscriber.subscribe(EventTopic.ORDER_CREATED, async (event: BaseEvent) => {
      this.logger.info(`Logging order completion event in Analytics: $${event.payload.totalAmount}`);
      await this.analyticsRepo.recordEvent({
        eventName: 'ORDER_COMPLETED',
        sourceService: event.sourceService || 'order-service',
        userId: event.payload.userId,
        properties: { amount: event.payload.totalAmount },
        timestamp: event.timestamp
      });
    });

    this.eventSubscriber.subscribe(EventTopic.USER_REGISTERED, async (event: BaseEvent) => {
      this.logger.info(`Logging user signup event in Analytics: ${event.payload.userId}`);
      await this.analyticsRepo.recordEvent({
        eventName: 'USER_REGISTERED',
        sourceService: 'auth-service',
        userId: event.payload.userId,
        properties: { role: event.payload.role, count: 1 },
        timestamp: event.timestamp
      });
    });
  }

  async getRevenueAnalytics() {
    return this.analyticsRepo.getRevenueMetrics();
  }

  async getUserSignupAnalytics() {
    return this.analyticsRepo.getSignupMetrics();
  }

  async getRawEvents() {
    return this.analyticsRepo.getAllEvents();
  }
}
