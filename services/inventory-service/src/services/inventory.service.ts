import { InventoryRepository } from '../repositories/inventory.repository';
import { Logger } from '../../../../packages/common/logger';
import { EventPublisher, EventTopic } from '../../../../packages/common/events';

export class InventoryService {
  private logger = new Logger('InventoryService');

  constructor(
    private inventoryRepo: InventoryRepository,
    private eventBus: EventPublisher
  ) {}

  async reserveStock(orderId: string, items: Array<{ productId: string; quantity: number }>) {
    // 1. Check availability for all items
    for (const item of items) {
      const stock = await this.inventoryRepo.getStock(item.productId);
      if (!stock || stock.availableQuantity < item.quantity) {
        throw new Error(`Insufficient stock for product ${item.productId}. Available: ${stock?.availableQuantity || 0}`);
      }
    }

    // 2. Perform lock reservation
    const reservation = await this.inventoryRepo.createReservation(orderId, items);

    this.logger.info(`Stock reserved: Reservation ${reservation.reservationId} for Order ${orderId}`);

    await this.eventBus.publish(EventTopic.STOCK_RESERVED, {
      reservationId: reservation.reservationId,
      orderId,
      items,
      status: 'RESERVED'
    });

    return reservation;
  }

  async releaseStock(reservationId: string, reason: string) {
    const success = await this.inventoryRepo.releaseReservation(reservationId);
    if (success) {
      this.logger.warn(`Released stock reservation ${reservationId}. Reason: ${reason}`);
      await this.eventBus.publish(EventTopic.STOCK_RELEASED, { reservationId, reason, timestamp: Date.now() });
    }
    return { success };
  }

  async getStockByProduct(productId: string) {
    const stock = await this.inventoryRepo.getStock(productId);
    if (!stock) throw new Error(`Inventory item for product ${productId} not found.`);
    return stock;
  }

  async getAllWarehouseStock() {
    return this.inventoryRepo.getAllStock();
  }
}
