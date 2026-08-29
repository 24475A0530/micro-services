export interface StockReservation {
  reservationId: string;
  orderId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  status: 'ACTIVE' | 'RELEASED' | 'CONSUMED' | 'EXPIRED';
  expiresAt: number;
  createdAt: number;
}

export interface WarehouseItem {
  id: string;
  warehouseId: string;
  warehouseName: string;
  productId: string;
  totalQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minThreshold: number;
  locationRack: string;
  updatedAt: number;
}
