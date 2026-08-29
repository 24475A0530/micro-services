import { InventoryRepository } from './repositories/inventory.repository';
import { InventoryService } from './services/inventory.service';
import { InMemoryEventBus } from '../../../packages/common/events';

describe('InventoryService Unit Tests', () => {
  let inventoryRepo: InventoryRepository;
  let eventBus: InMemoryEventBus;
  let inventoryService: InventoryService;

  beforeEach(() => {
    inventoryRepo = new InventoryRepository();
    eventBus = new InMemoryEventBus();
    inventoryService = new InventoryService(inventoryRepo, eventBus);
  });

  test('should check product stock correctly', async () => {
    const stock = await inventoryService.getStockByProduct('prod_macbook_pro_16');
    expect(stock.availableQuantity).toBeGreaterThan(0);
  });

  test('should create stock reservation for valid order', async () => {
    const reservation = await inventoryService.reserveStock('ord_999', [
      { productId: 'prod_macbook_pro_16', quantity: 2 }
    ]);

    expect(reservation.reservationId).toBeDefined();
    expect(reservation.status).toBe('ACTIVE');
  });

  test('should release stock reservation on failure', async () => {
    const reservation = await inventoryService.reserveStock('ord_1000', [
      { productId: 'prod_macbook_pro_16', quantity: 1 }
    ]);

    const result = await inventoryService.releaseStock(reservation.reservationId, 'Order cancelled');
    expect(result.success).toBe(true);
  });
});
