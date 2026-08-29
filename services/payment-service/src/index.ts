import express from 'express';
import { PaymentRepository } from './repositories/payment.repository';
import { PaymentService } from './services/payment.service';
import { PaymentController } from './controllers/payment.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3005;
const logger = new Logger('PaymentServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const paymentRepo = new PaymentRepository();
const eventBus = new InMemoryEventBus();
const paymentService = new PaymentService(paymentRepo, eventBus);
const paymentController = new PaymentController(paymentService);

// Routes
app.get('/api/v1/payments/ledger', paymentController.getLedger);
app.get('/api/v1/payments/:id', paymentController.getTransaction);
app.post('/api/v1/payments/process', paymentController.processPayment);
app.post('/api/v1/payments/:transactionId/refund', paymentController.refundPayment);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'payment-service', ledgerEngine: 'ACTIVE', timestamp: new Date().toISOString() });
});

export { app, paymentService, paymentRepo };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Payment Service running on HTTP port ${PORT} with Ledger Engine active`);
  });
}
