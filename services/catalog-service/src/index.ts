import express from 'express';
import { ProductRepository } from './repositories/product.repository';
import { CatalogService } from './services/catalog.service';
import { CatalogController } from './controllers/catalog.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3002;
const logger = new Logger('CatalogServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const productRepo = new ProductRepository();
const eventBus = new InMemoryEventBus();
const catalogService = new CatalogService(productRepo, eventBus);
const catalogController = new CatalogController(catalogService);

// Routes
app.get('/api/v1/products', catalogController.getProducts);
app.get('/api/v1/products/categories', catalogController.getCategories);
app.get('/api/v1/products/:id', catalogController.getProductById);
app.post('/api/v1/products', catalogController.createProduct);
app.patch('/api/v1/products/:id/stock', catalogController.updateStock);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'catalog-service', timestamp: new Date().toISOString() });
});

export { app, catalogService, productRepo };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Catalog Service running on HTTP port ${PORT}`);
  });
}
