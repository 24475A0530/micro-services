import { OrderStatus, SagaState } from '../../../packages/common/dto';

export interface OrderItemEntity {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderEntity {
  id: string;
  userId: string;
  status: OrderStatus;
  sagaState: SagaState;
  totalAmount: number;
  items: OrderItemEntity[];
  shippingAddress: string;
  paymentMethod: string;
  transactionId?: string;
  reservationId?: string;
  cancellationReason?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CreateOrderDto {
  userId: string;
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  shippingAddress: string;
  paymentMethod: string;
}
