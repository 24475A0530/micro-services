export interface TimeSeriesMetricPoint {
  timestamp: number;
  label: string;
  value: number;
}

export interface MetricAggregationResult {
  metricType: 'REVENUE' | 'ORDER_COUNT' | 'USER_SIGNUPS' | 'STOCK_DEPLETIONS';
  period: 'HOUR' | 'DAY' | 'WEEK' | 'MONTH';
  total: number;
  average: number;
  dataPoints: TimeSeriesMetricPoint[];
}

export interface AnalyticsEventRecord {
  id: string;
  eventName: string;
  sourceService: string;
  userId?: string;
  properties: Record<string, any>;
  timestamp: number;
}
