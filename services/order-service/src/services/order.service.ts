import { OrderRepository } from '../repositories/order.repository';
import { CreateOrderDto, OrderEntity, OrderItemEntity } from '../models/order.model';
import { OrderSagaOrchestrator } from '../saga/saga-orchestrator';
import { OrderStatus, SagaState } from '../../../../packages/common/dto';
import { Logger } from '../../../../packages/common/logger';
import { EventPublisher, EventTopic } from '../../../../packages/common/events';

export class OrderService {
  private logger = new Logger('OrderService');
  private sagaOrchestrator: OrderSagaOrchestrator;

  constructor(
    private orderRepo: OrderRepository,
    private eventBus: EventPublisher
  ) {
    this.sagaOrchestrator = new OrderSagaOrchestrator(eventBus);
  }

  async createOrder(dto: CreateOrderDto) {
    const orderId = `ord_${Math.random().toString(36).substring(2, 11)}`;

    // Mock catalog price lookup
    const items: OrderItemEntity[] = dto.items.map((item, index) => ({
      productId: item.productId,
      sku: `SKU-PROD-${index + 1}`,
      name: `Product ${item.productId}`,
      quantity: item.quantity,
      unitPrice: 299.99,
      totalPrice: item.quantity * 299.99
    }));

    const totalAmount = items.reduce((sum, i) => sum + i.totalPrice, 0);

    const newOrder: OrderEntity = {
      id: orderId,
      userId: dto.userId,
      status: OrderStatus.CREATED,
      sagaState: SagaState.STARTED,
      totalAmount,
      items,
      shippingAddress: dto.shippingAddress,
      paymentMethod: dto.paymentMethod,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await this.orderRepo.create(newOrder);

    // Mock payment processor dependency
    const paymentProcessor = async (order: OrderEntity) => {
      this.logger.info(`Processing payment for Order ${order.id}...`);
      return { success: true, transactionId: `txn_${Math.random().toString(36).substring(2, 11)}` };
    };

    // Mock inventory reserver dependency
    const inventoryReserver = async (order: OrderEntity) => {
      this.logger.info(`Reserving inventory for Order ${order.id}...`);
      return { success: true, reservationId: `res_${Math.random().toString(36).substring(2, 11)}` };
    };

    // Mock compensation actions
    const paymentCompensator = async (txnId: string) => {
      this.logger.warn(`Compensating action: Refunded payment ${txnId}`);
    };

    const inventoryCompensator = async (resId: string) => {
      this.logger.warn(`Compensating action: Released inventory reservation ${resId}`);
    };

    // Execute Saga Transaction
    const sagaResult = await this.sagaOrchestrator.executeCreateOrderSaga(
      newOrder,
      paymentProcessor,
      inventoryReserver,
      paymentCompensator,
      inventoryCompensator
    );

    await this.orderRepo.update(newOrder.id, {
      status: sagaResult.orderStatus,
      sagaState: sagaResult.finalState,
      transactionId: sagaResult.transactionId,
      reservationId: sagaResult.reservationId
    });

    return await this.orderRepo.findById(newOrder.id);
  }

  async getOrder(orderId: string) {
    const order = await this.orderRepo.findById(orderId);
    if (!order) throw new Error(`Order ${orderId} not found`);
    return order;
  }

  async getUserOrders(userId: string) {
    return this.orderRepo.findByUserId(userId);
  }

  async getAllOrders() {
    return this.orderRepo.findAll();
  }

  async cancelOrder(orderId: string, reason: string) {
    const order = await this.orderRepo.findById(orderId);
    if (!order) throw new Error(`Order ${orderId} not found`);

    if (order.status === OrderStatus.SHIPPED || order.status === OrderStatus.DELIVERED) {
      throw new Error(`Cannot cancel order in ${order.status} state.`);
    }

    await this.orderRepo.update(orderId, {
      status: OrderStatus.CANCELLED,
      cancellationReason: reason
    });

    await this.eventBus.publish(EventTopic.ORDER_CANCELLED, {
      orderId,
      userId: order.userId,
      reason,
      timestamp: Date.now()
    });

    return this.orderRepo.findById(orderId);
  }
}
