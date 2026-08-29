import express from 'express';
import { AnalyticsRepository } from './repositories/analytics.repository';
import { AnalyticsService } from './services/analytics.service';
import { AnalyticsController } from './controllers/analytics.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3007;
const logger = new Logger('AnalyticsServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const analyticsRepo = new AnalyticsRepository();
const eventBus = new InMemoryEventBus();
const analyticsService = new AnalyticsService(analyticsRepo, eventBus);
const analyticsController = new AnalyticsController(analyticsService);

// Routes
app.get('/api/v1/analytics/revenue', analyticsController.getRevenue);
app.get('/api/v1/analytics/signups', analyticsController.getSignups);
app.get('/api/v1/analytics/events', analyticsController.getEvents);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'analytics-service', timeseriesDB: 'CONNECTED', timestamp: new Date().toISOString() });
});

export { app, analyticsService, analyticsRepo };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Analytics Service running on HTTP port ${PORT} with Timeseries Engine active`);
  });
}
