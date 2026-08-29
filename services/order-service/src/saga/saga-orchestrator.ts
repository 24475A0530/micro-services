import { OrderEntity } from '../models/order.model';
import { OrderStatus, SagaState } from '../../../../packages/common/dto';
import { EventPublisher, EventTopic } from '../../../../packages/common/events';
import { Logger } from '../../../../packages/common/logger';

export interface SagaExecutionResult {
  success: boolean;
  finalState: SagaState;
  orderStatus: OrderStatus;
  errorReason?: string;
  transactionId?: string;
  reservationId?: string;
}

export class OrderSagaOrchestrator {
  private logger = new Logger('OrderSagaOrchestrator');

  constructor(private eventBus: EventPublisher) {}

  async executeCreateOrderSaga(
    order: OrderEntity,
    paymentProcessor: (order: OrderEntity) => Promise<{ success: boolean; transactionId?: string; error?: string }>,
    inventoryReserver: (order: OrderEntity) => Promise<{ success: boolean; reservationId?: string; error?: string }>,
    paymentCompensator: (transactionId: string) => Promise<void>,
    inventoryCompensator: (reservationId: string) => Promise<void>
  ): Promise<SagaExecutionResult> {
    this.logger.info(`Starting Saga Workflow for Order ${order.id}`);

    // Step 1: Payment Processing
    order.sagaState = SagaState.PAYMENT_PENDING;
    order.status = OrderStatus.PENDING_PAYMENT;

    const paymentResult = await paymentProcessor(order);

    if (!paymentResult.success) {
      this.logger.warn(`Saga Payment Step Failed for Order ${order.id}: ${paymentResult.error}`);
      order.sagaState = SagaState.PAYMENT_FAILED;
      order.status = OrderStatus.FAILED;

      await this.eventBus.publish(EventTopic.PAYMENT_FAILED, {
        orderId: order.id,
        userId: order.userId,
        amount: order.totalAmount,
        reason: paymentResult.error
      });

      return {
        success: false,
        finalState: SagaState.PAYMENT_FAILED,
        orderStatus: OrderStatus.FAILED,
        errorReason: paymentResult.error || 'Payment failed'
      };
    }

    order.transactionId = paymentResult.transactionId;
    order.sagaState = SagaState.PAYMENT_SUCCESS;

    // Step 2: Inventory Reservation
    order.sagaState = SagaState.INVENTORY_PENDING;
    const inventoryResult = await inventoryReserver(order);

    if (!inventoryResult.success) {
      this.logger.error(`Saga Inventory Step Failed for Order ${order.id}! Initiating Compensation...`);
      order.sagaState = SagaState.COMPENSATING;

      // COMPENSATING ACTION: Refund Payment
      if (order.transactionId) {
        await paymentCompensator(order.transactionId);
      }

      order.sagaState = SagaState.ROLLBACK_COMPLETE;
      order.status = OrderStatus.FAILED;

      return {
        success: false,
        finalState: SagaState.ROLLBACK_COMPLETE,
        orderStatus: OrderStatus.FAILED,
        errorReason: inventoryResult.error || 'Inventory reservation failed. Payment refunded.'
      };
    }

    // Step 3: Saga Success
    order.reservationId = inventoryResult.reservationId;
    order.sagaState = SagaState.COMPLETED;
    order.status = OrderStatus.PROCESSING;

    this.logger.info(`Saga Workflow Completed Successfully for Order ${order.id}`);

    await this.eventBus.publish(EventTopic.ORDER_CREATED, {
      orderId: order.id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      items: order.items.map(i => ({ productId: i.productId, sku: i.sku, quantity: i.quantity, price: i.unitPrice })),
      shippingAddress: order.shippingAddress
    });

    return {
      success: true,
      finalState: SagaState.COMPLETED,
      orderStatus: OrderStatus.PROCESSING,
      transactionId: order.transactionId,
      reservationId: order.reservationId
    };
  }
}
