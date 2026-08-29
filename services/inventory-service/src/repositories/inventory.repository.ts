import { WarehouseItem, StockReservation } from '../models/inventory.model';

export class InventoryRepository {
  private stockItems = new Map<string, WarehouseItem>();
  private reservations = new Map<string, StockReservation>();

  constructor() {
    this.seedInventory();
  }

  private seedInventory() {
    const items: WarehouseItem[] = [
      {
        id: 'inv_wh1_macbook',
        warehouseId: 'wh_main_east',
        warehouseName: 'Main East Fulfillment Hub',
        productId: 'prod_macbook_pro_16',
        totalQuantity: 50,
        reservedQuantity: 5,
        availableQuantity: 45,
        minThreshold: 10,
        locationRack: 'A1-R4-S2',
        updatedAt: Date.now()
      },
      {
        id: 'inv_wh1_headset',
        warehouseId: 'wh_main_east',
        warehouseName: 'Main East Fulfillment Hub',
        productId: 'prod_headset_noise_cancelling',
        totalQuantity: 150,
        reservedQuantity: 30,
        availableQuantity: 120,
        minThreshold: 25,
        locationRack: 'B2-R1-S4',
        updatedAt: Date.now()
      },
      {
        id: 'inv_wh1_smartwatch',
        warehouseId: 'wh_main_east',
        warehouseName: 'Main East Fulfillment Hub',
        productId: 'prod_smartwatch_v2',
        totalQuantity: 100,
        reservedQuantity: 20,
        availableQuantity: 80,
        minThreshold: 15,
        locationRack: 'C3-R2-S1',
        updatedAt: Date.now()
      }
    ];

    for (const item of items) {
      this.stockItems.set(item.productId, item);
    }
  }

  async getStock(productId: string): Promise<WarehouseItem | null> {
    return this.stockItems.get(productId) || null;
  }

  async getAllStock(): Promise<WarehouseItem[]> {
    return Array.from(this.stockItems.values());
  }

  async createReservation(orderId: string, items: Array<{ productId: string; quantity: number }>): Promise<StockReservation> {
    const reservation: StockReservation = {
      reservationId: `res_${Math.random().toString(36).substring(2, 11)}`,
      orderId,
      items,
      status: 'ACTIVE',
      expiresAt: Date.now() + (15 * 60 * 1000), // 15 mins lock
      createdAt: Date.now()
    };

    // Update reserved balances
    for (const item of items) {
      const stock = this.stockItems.get(item.productId);
      if (stock) {
        stock.reservedQuantity += item.quantity;
        stock.availableQuantity = Math.max(0, stock.totalQuantity - stock.reservedQuantity);
        stock.updatedAt = Date.now();
      }
    }

    this.reservations.set(reservation.reservationId, reservation);
    return reservation;
  }

  async releaseReservation(reservationId: string): Promise<boolean> {
    const res = this.reservations.get(reservationId);
    if (!res || res.status !== 'ACTIVE') return false;

    for (const item of res.items) {
      const stock = this.stockItems.get(item.productId);
      if (stock) {
        stock.reservedQuantity = Math.max(0, stock.reservedQuantity - item.quantity);
        stock.availableQuantity = Math.max(0, stock.totalQuantity - stock.reservedQuantity);
        stock.updatedAt = Date.now();
      }
    }

    res.status = 'RELEASED';
    return true;
  }

  async consumeReservation(reservationId: string): Promise<boolean> {
    const res = this.reservations.get(reservationId);
    if (!res || res.status !== 'ACTIVE') return false;

    for (const item of res.items) {
      const stock = this.stockItems.get(item.productId);
      if (stock) {
        stock.totalQuantity = Math.max(0, stock.totalQuantity - item.quantity);
        stock.reservedQuantity = Math.max(0, stock.reservedQuantity - item.quantity);
        stock.availableQuantity = Math.max(0, stock.totalQuantity - stock.reservedQuantity);
        stock.updatedAt = Date.now();
      }
    }

    res.status = 'CONSUMED';
    return true;
  }
}
