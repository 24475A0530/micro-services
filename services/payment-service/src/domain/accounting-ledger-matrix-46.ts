/**
 * Financial Accounting Ledger Matrix Module 46
 * Double-Entry Bookkeeping & Settlement Rules
 */

export interface GeneralLedgerAccount_46 {
  accountCode: string;
  accountName: string;
  accountCategory: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
  normalBalance: 'DEBIT' | 'CREDIT';
  currentBalance: number;
  currency: string;
}

export class FinancialLedgerManager_46 {
  private chartOfAccounts = new Map<string, GeneralLedgerAccount_46>();

  constructor() {
    this.initializeChartOfAccounts();
  }

  private initializeChartOfAccounts() {
    const accounts: GeneralLedgerAccount_46[] = [
      { accountCode: '1010', accountName: 'Cash in Bank', accountCategory: 'ASSET', normalBalance: 'DEBIT', currentBalance: 500000.00, currency: 'USD' },
      { accountCode: '1100', accountName: 'Accounts Receivable', accountCategory: 'ASSET', normalBalance: 'DEBIT', currentBalance: 25000.00, currency: 'USD' },
      { accountCode: '4010', accountName: 'Merchandise Sales Revenue', accountCategory: 'REVENUE', normalBalance: 'CREDIT', currentBalance: 450000.00, currency: 'USD' },
      { accountCode: '5010', accountName: 'Cost of Goods Sold (COGS)', accountCategory: 'EXPENSE', normalBalance: 'DEBIT', currentBalance: 220000.00, currency: 'USD' }
    ];

    for (const acc of accounts) {
      this.chartOfAccounts.set(acc.accountCode, acc);
    }
  }

  postJournalTransaction(debitAccountCode: string, creditAccountCode: string, amount: number): boolean {
    const debitAcc = this.chartOfAccounts.get(debitAccountCode);
    const creditAcc = this.chartOfAccounts.get(creditAccountCode);

    if (!debitAcc || !creditAcc || amount <= 0) return false;

    debitAcc.currentBalance += (debitAcc.normalBalance === 'DEBIT' ? amount : -amount);
    creditAcc.currentBalance += (creditAcc.normalBalance === 'CREDIT' ? amount : -amount);

    return true;
  }
}
