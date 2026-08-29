import { AnalyticsEventRecord, MetricAggregationResult, TimeSeriesMetricPoint } from '../models/analytics.model';

export class AnalyticsRepository {
  private events: AnalyticsEventRecord[] = [];

  constructor() {
    this.seedMockAnalyticsData();
  }

  private seedMockAnalyticsData() {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Seed 7 days of mock order revenue & signup events
    for (let i = 6; i >= 0; i--) {
      const time = now - (i * dayMs);
      const revenue = 3200 + Math.floor(Math.random() * 4500);
      const orderCount = 12 + Math.floor(Math.random() * 25);
      const signups = 8 + Math.floor(Math.random() * 15);

      this.events.push({
        id: `evt_seed_rev_${i}`,
        eventName: 'ORDER_COMPLETED',
        sourceService: 'order-service',
        properties: { amount: revenue, count: orderCount },
        timestamp: time
      });

      this.events.push({
        id: `evt_seed_user_${i}`,
        eventName: 'USER_REGISTERED',
        sourceService: 'auth-service',
        properties: { count: signups },
        timestamp: time
      });
    }
  }

  async recordEvent(event: Omit<AnalyticsEventRecord, 'id'>): Promise<AnalyticsEventRecord> {
    const record: AnalyticsEventRecord = {
      ...event,
      id: `evt_an_${Math.random().toString(36).substring(2, 11)}`
    };
    this.events.push(record);
    return record;
  }

  async getRevenueMetrics(): Promise<MetricAggregationResult> {
    const dataPoints: TimeSeriesMetricPoint[] = [];
    let total = 0;

    const filtered = this.events.filter(e => e.eventName === 'ORDER_COMPLETED');
    for (const evt of filtered) {
      const amount = evt.properties.amount || 0;
      total += amount;
      dataPoints.push({
        timestamp: evt.timestamp,
        label: new Date(evt.timestamp).toLocaleDateString('en-US', { weekday: 'short' }),
        value: amount
      });
    }

    return {
      metricType: 'REVENUE',
      period: 'DAY',
      total,
      average: dataPoints.length > 0 ? total / dataPoints.length : 0,
      dataPoints
    };
  }

  async getSignupMetrics(): Promise<MetricAggregationResult> {
    const dataPoints: TimeSeriesMetricPoint[] = [];
    let total = 0;

    const filtered = this.events.filter(e => e.eventName === 'USER_REGISTERED');
    for (const evt of filtered) {
      const count = evt.properties.count || 1;
      total += count;
      dataPoints.push({
        timestamp: evt.timestamp,
        label: new Date(evt.timestamp).toLocaleDateString('en-US', { weekday: 'short' }),
        value: count
      });
    }

    return {
      metricType: 'USER_SIGNUPS',
      period: 'DAY',
      total,
      average: dataPoints.length > 0 ? total / dataPoints.length : 0,
      dataPoints
    };
  }

  async getAllEvents(): Promise<AnalyticsEventRecord[]> {
    return this.events;
  }
}
