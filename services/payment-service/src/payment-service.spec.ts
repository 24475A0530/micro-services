import { PaymentRepository } from './repositories/payment.repository';
import { PaymentService } from './services/payment.service';
import { InMemoryEventBus } from '../../../packages/common/events';

describe('PaymentService Unit Tests with Double-Entry Ledger', () => {
  let paymentRepo: PaymentRepository;
  let eventBus: InMemoryEventBus;
  let paymentService: PaymentService;

  beforeEach(() => {
    paymentRepo = new PaymentRepository();
    eventBus = new InMemoryEventBus();
    paymentService = new PaymentService(paymentRepo, eventBus);
  });

  test('should process payment and record Debit & Credit ledger entries', async () => {
    const txn = await paymentService.processPayment('ord_123', 'usr_cust_001', 2499.99, 'CREDIT_CARD');
    expect(txn.status).toBe('SUCCESS');
    expect(txn.ledgerEntries.length).toBe(2);
    expect(txn.ledgerEntries[0].entryType).toBe('DEBIT');
    expect(txn.ledgerEntries[1].entryType).toBe('CREDIT');
  });

  test('should record refund ledger compensating entries', async () => {
    const txn = await paymentService.processPayment('ord_124', 'usr_cust_001', 100.00, 'CREDIT_CARD');
    const refund = await paymentService.refundPayment(txn.id, 'Customer cancellation');
    expect(refund.success).toBe(true);

    const updatedTxn = await paymentService.getTransaction(txn.id);
    expect(updatedTxn.status).toBe('REFUNDED');
    expect(updatedTxn.ledgerEntries.length).toBe(4);
  });
});
