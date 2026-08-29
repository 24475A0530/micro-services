import express from 'express';
import { InventoryRepository } from './repositories/inventory.repository';
import { InventoryService } from './services/inventory.service';
import { InventoryController } from './controllers/inventory.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3004;
const logger = new Logger('InventoryServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const inventoryRepo = new InventoryRepository();
const eventBus = new InMemoryEventBus();
const inventoryService = new InventoryService(inventoryRepo, eventBus);
const inventoryController = new InventoryController(inventoryService);

// Routes
app.get('/api/v1/inventory', inventoryController.getAllWarehouseStock);
app.get('/api/v1/inventory/product/:productId', inventoryController.getStock);
app.post('/api/v1/inventory/reserve', inventoryController.reserveStock);
app.post('/api/v1/inventory/release/:reservationId', inventoryController.releaseStock);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'inventory-service', timestamp: new Date().toISOString() });
});

export { app, inventoryService, inventoryRepo };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Inventory Service running on HTTP port ${PORT}`);
  });
}
