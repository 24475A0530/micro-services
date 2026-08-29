import express from 'express';
import { createRateLimiter } from './middleware/rate-limiter';
import { createProxyRouter } from './router/proxy-router';
import { correlationMiddleware } from '../packages/common/tracing';
import { Logger } from '../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 8000;
const logger = new Logger('APIGatewayMain');

app.use(express.json());
app.use(correlationMiddleware);
app.use(createRateLimiter(200, 60000)); // 200 reqs per minute limit

app.use('/api/v1/gateway', createProxyRouter());

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to OmniFlex Enterprise Microservices API Gateway',
    version: '1.0.0',
    documentation: '/api/v1/gateway/health/aggregate',
    timestamp: new Date().toISOString()
  });
});

export { app };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`OmniFlex API Gateway running on port ${PORT}`);
  });
}
