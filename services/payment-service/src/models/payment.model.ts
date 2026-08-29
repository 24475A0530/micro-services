export interface DoubleEntryLedgerRecord {
  id: string;
  transactionId: string;
  accountType: 'ACCOUNTS_RECEIVABLE' | 'CASH_RESERVE' | 'MERCHANT_REVENUE' | 'REFUND_EXPENSE';
  entryType: 'DEBIT' | 'CREDIT';
  amount: number;
  currency: string;
  createdAt: number;
}

export interface PaymentTransactionEntity {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  gatewayTransactionId: string;
  authorizationCode: string;
  ledgerEntries: DoubleEntryLedgerRecord[];
  failureReason?: string;
  createdAt: number;
  updatedAt: number;
}
