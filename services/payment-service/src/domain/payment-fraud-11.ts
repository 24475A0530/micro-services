/**
 * Payment Domain Module Batch 11
 * Anti-Fraud Risk Scoring & Multi-Currency Converter
 */

export interface AntiFraudRule_11 {
  ruleId: string;
  ruleName: string;
  riskScoreWeight: number;
  condition: 'HIGH_AMOUNT' | 'IP_LOCATION_MISMATCH' | 'RAPID_TRANSACTIONS' | 'CVV_FAILURE';
}

export class PaymentAntiFraudEngine_11 {
  private rules: AntiFraudRule_11[] = [
    { ruleId: 'fraud_01', ruleName: 'High Single Order Amount', riskScoreWeight: 35, condition: 'HIGH_AMOUNT' },
    { ruleId: 'fraud_02', ruleName: 'IP Geo Mismatch', riskScoreWeight: 40, condition: 'IP_LOCATION_MISMATCH' },
    { ruleId: 'fraud_03', ruleName: 'Rapid Card Tries', riskScoreWeight: 50, condition: 'RAPID_TRANSACTIONS' }
  ];

  assessTransactionRisk(amount: number, ipCountry: string, billingCountry: string, recentTxnCount: number): { riskScore: number; recommendation: 'APPROVE' | 'REVIEW' | 'DECLINE' } {
    let score = 0;

    if (amount > 2000) score += 35;
    if (ipCountry !== billingCountry) score += 40;
    if (recentTxnCount > 3) score += 50;

    let recommendation: 'APPROVE' | 'REVIEW' | 'DECLINE' = 'APPROVE';
    if (score >= 70) recommendation = 'DECLINE';
    else if (score >= 40) recommendation = 'REVIEW';

    return { riskScore: score, recommendation };
  }

  convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
    const exchangeRates: Record<string, number> = {
      USD: 1.0,
      EUR: 0.92,
      GBP: 0.78,
      CAD: 1.35,
      JPY: 155.2
    };

    const fromRate = exchangeRates[fromCurrency] || 1.0;
    const toRate = exchangeRates[toCurrency] || 1.0;
    const inUsd = amount / fromRate;
    return Math.round(inUsd * toRate * 100) / 100;
  }
}
