import express from 'express';
import { OrderRepository } from './repositories/order.repository';
import { OrderService } from './services/order.service';
import { OrderController } from './controllers/order.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3003;
const logger = new Logger('OrderServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const orderRepo = new OrderRepository();
const eventBus = new InMemoryEventBus();
const orderService = new OrderService(orderRepo, eventBus);
const orderController = new OrderController(orderService);

// Routes
app.get('/api/v1/orders', orderController.getAllOrders);
app.get('/api/v1/orders/user/:userId', orderController.getUserOrders);
app.get('/api/v1/orders/:id', orderController.getOrder);
app.post('/api/v1/orders', orderController.createOrder);
app.post('/api/v1/orders/:id/cancel', orderController.cancelOrder);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'order-service', sagaEngine: 'ACTIVE', timestamp: new Date().toISOString() });
});

export { app, orderService, orderRepo };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Order Service running on HTTP port ${PORT} with Saga Engine initialized`);
  });
}
