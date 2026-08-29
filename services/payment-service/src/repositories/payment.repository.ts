import { PaymentTransactionEntity, DoubleEntryLedgerRecord } from '../models/payment.model';

export class PaymentRepository {
  private transactions = new Map<string, PaymentTransactionEntity>();
  private ledger = new Map<string, DoubleEntryLedgerRecord[]>();

  async findById(id: string): Promise<PaymentTransactionEntity | null> {
    return this.transactions.get(id) || null;
  }

  async findByOrderId(orderId: string): Promise<PaymentTransactionEntity | null> {
    for (const txn of this.transactions.values()) {
      if (txn.orderId === orderId) return txn;
    }
    return null;
  }

  async createTransaction(txn: PaymentTransactionEntity): Promise<PaymentTransactionEntity> {
    this.transactions.set(txn.id, txn);
    this.ledger.set(txn.id, txn.ledgerEntries);
    return txn;
  }

  async updateTransaction(id: string, updates: Partial<PaymentTransactionEntity>): Promise<PaymentTransactionEntity | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updated = { ...existing, ...updates, updatedAt: Date.now() };
    this.transactions.set(id, updated);
    return updated;
  }

  async getAllLedgerEntries(): Promise<DoubleEntryLedgerRecord[]> {
    const all: DoubleEntryLedgerRecord[] = [];
    for (const entries of this.ledger.values()) {
      all.push(...entries);
    }
    return all;
  }
}
