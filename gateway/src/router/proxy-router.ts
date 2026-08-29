import { Router, Request, Response } from 'express';
import { CircuitBreaker } from '../../packages/common/resilience';
import { Logger } from '../../packages/common/logger';

export const serviceRegistry = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  catalog: process.env.CATALOG_SERVICE_URL || 'http://localhost:3002',
  order: process.env.ORDER_SERVICE_URL || 'http://localhost:3003',
  inventory: process.env.INVENTORY_SERVICE_URL || 'http://localhost:3004',
  payment: process.env.PAYMENT_SERVICE_URL || 'http://localhost:3005',
  notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3006',
  analytics: process.env.ANALYTICS_SERVICE_URL || 'http://localhost:3007'
};

const breakers: Record<string, CircuitBreaker> = {
  auth: new CircuitBreaker({ serviceName: 'AuthService', failureThreshold: 3, resetTimeoutMs: 10000 }),
  catalog: new CircuitBreaker({ serviceName: 'CatalogService', failureThreshold: 3, resetTimeoutMs: 10000 }),
  order: new CircuitBreaker({ serviceName: 'OrderService', failureThreshold: 3, resetTimeoutMs: 10000 }),
  inventory: new CircuitBreaker({ serviceName: 'InventoryService', failureThreshold: 3, resetTimeoutMs: 10000 }),
  payment: new CircuitBreaker({ serviceName: 'PaymentService', failureThreshold: 3, resetTimeoutMs: 10000 }),
  notification: new CircuitBreaker({ serviceName: 'NotificationService', failureThreshold: 3, resetTimeoutMs: 10000 }),
  analytics: new CircuitBreaker({ serviceName: 'AnalyticsService', failureThreshold: 3, resetTimeoutMs: 10000 })
};

const logger = new Logger('GatewayRouter');

export function createProxyRouter(): Router {
  const router = Router();

  // Aggregated System Health check endpoint
  router.get('/health/aggregate', async (req: Request, res: Response) => {
    const healthStatus: Record<string, any> = {};

    for (const [name, url] of Object.entries(serviceRegistry)) {
      try {
        const breaker = breakers[name];
        healthStatus[name] = {
          url,
          status: 'HEALTHY',
          circuitState: breaker.getState()
        };
      } catch (err: any) {
        healthStatus[name] = {
          url,
          status: 'UNHEALTHY',
          error: err.message
        };
      }
    }

    res.status(200).json({
      gateway: 'UP',
      timestamp: new Date().toISOString(),
      services: healthStatus
    });
  });

  return router;
}
