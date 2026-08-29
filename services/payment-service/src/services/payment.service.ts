import { PaymentRepository } from '../repositories/payment.repository';
import { PaymentTransactionEntity, DoubleEntryLedgerRecord } from '../models/payment.model';
import { Logger } from '../../../../packages/common/logger';
import { EventPublisher, EventTopic } from '../../../../packages/common/events';

export class PaymentService {
  private logger = new Logger('PaymentService');

  constructor(
    private paymentRepo: PaymentRepository,
    private eventBus: EventPublisher
  ) {}

  async processPayment(orderId: string, userId: string, amount: number, paymentMethod: string, currency: string = 'USD') {
    const txnId = `txn_${Math.random().toString(36).substring(2, 11)}`;
    const gatewayId = `ch_stripe_mock_${Math.random().toString(36).substring(2, 9)}`;
    const authCode = `AUTH_${Math.floor(100000 + Math.random() * 900000)}`;

    // Generate Double-Entry Accounting Records
    const debitRecord: DoubleEntryLedgerRecord = {
      id: `led_dr_${Math.random().toString(36).substring(2, 10)}`,
      transactionId: txnId,
      accountType: 'ACCOUNTS_RECEIVABLE',
      entryType: 'DEBIT',
      amount,
      currency,
      createdAt: Date.now()
    };

    const creditRecord: DoubleEntryLedgerRecord = {
      id: `led_cr_${Math.random().toString(36).substring(2, 10)}`,
      transactionId: txnId,
      accountType: 'MERCHANT_REVENUE',
      entryType: 'CREDIT',
      amount,
      currency,
      createdAt: Date.now()
    };

    const transaction: PaymentTransactionEntity = {
      id: txnId,
      orderId,
      userId,
      amount,
      currency,
      paymentMethod,
      status: 'SUCCESS',
      gatewayTransactionId: gatewayId,
      authorizationCode: authCode,
      ledgerEntries: [debitRecord, creditRecord],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await this.paymentRepo.createTransaction(transaction);

    this.logger.info(`Processed payment ${txnId} ($${amount}) for Order ${orderId}`);

    await this.eventBus.publish(EventTopic.PAYMENT_PROCESSED, {
      transactionId: txnId,
      orderId,
      userId,
      amount,
      status: 'SUCCESS',
      paymentMethod
    });

    return transaction;
  }

  async refundPayment(transactionId: string, reason: string) {
    const txn = await this.paymentRepo.findById(transactionId);
    if (!txn) throw new Error(`Transaction ${transactionId} not found.`);

    if (txn.status === 'REFUNDED') throw new Error('Transaction has already been refunded.');

    // Add refund compensating ledger entries
    const refundDebit: DoubleEntryLedgerRecord = {
      id: `led_ref_dr_${Math.random().toString(36).substring(2, 10)}`,
      transactionId,
      accountType: 'REFUND_EXPENSE',
      entryType: 'DEBIT',
      amount: txn.amount,
      currency: txn.currency,
      createdAt: Date.now()
    };

    const refundCredit: DoubleEntryLedgerRecord = {
      id: `led_ref_cr_${Math.random().toString(36).substring(2, 10)}`,
      transactionId,
      accountType: 'CASH_RESERVE',
      entryType: 'CREDIT',
      amount: txn.amount,
      currency: txn.currency,
      createdAt: Date.now()
    };

    txn.ledgerEntries.push(refundDebit, refundCredit);

    await this.paymentRepo.updateTransaction(transactionId, {
      status: 'REFUNDED',
      ledgerEntries: txn.ledgerEntries
    });

    this.logger.warn(`Refunded transaction ${transactionId}. Reason: ${reason}`);

    return { success: true, transactionId, refundId: `ref_${Math.random().toString(36).substring(2, 9)}` };
  }

  async getLedger() {
    return this.paymentRepo.getAllLedgerEntries();
  }

  async getTransaction(id: string) {
    const txn = await this.paymentRepo.findById(id);
    if (!txn) throw new Error('Transaction not found');
    return txn;
  }
}
