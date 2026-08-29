import { OrderRepository } from './repositories/order.repository';
import { OrderService } from './services/order.service';
import { InMemoryEventBus } from '../../../packages/common/events';
import { OrderStatus, SagaState } from '../../../packages/common/dto';

describe('OrderService Unit Tests with Saga Engine', () => {
  let orderRepo: OrderRepository;
  let eventBus: InMemoryEventBus;
  let orderService: OrderService;

  beforeEach(() => {
    orderRepo = new OrderRepository();
    eventBus = new InMemoryEventBus();
    orderService = new OrderService(orderRepo, eventBus);
  });

  test('should execute full Saga workflow for new order', async () => {
    const order = await orderService.createOrder({
      userId: 'usr_cust_001',
      items: [{ productId: 'prod_macbook_pro_16', quantity: 1 }],
      shippingAddress: '123 Tech Lane, Silicon Valley',
      paymentMethod: 'CREDIT_CARD'
    });

    expect(order).toBeDefined();
    expect(order?.sagaState).toBe(SagaState.COMPLETED);
    expect(order?.status).toBe(OrderStatus.PROCESSING);
    expect(order?.transactionId).toBeDefined();
    expect(order?.reservationId).toBeDefined();
  });
});
