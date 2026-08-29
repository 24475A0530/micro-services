import express from 'express';
import { NotificationService } from './services/notification.service';
import { NotificationController } from './controllers/notification.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3006;
const logger = new Logger('NotificationServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const eventBus = new InMemoryEventBus();
const notificationService = new NotificationService(eventBus);
const notificationController = new NotificationController(notificationService);

// Routes
app.get('/api/v1/notifications', notificationController.getAllNotifications);
app.get('/api/v1/notifications/user/:recipientId', notificationController.getRecipientNotifications);
app.post('/api/v1/notifications/send', notificationController.sendNotification);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'notification-service', webSocketGateway: 'ACTIVE', timestamp: new Date().toISOString() });
});

export { app, notificationService };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Notification Service running on HTTP port ${PORT} with WebSocket & Event Listeners active`);
  });
}
