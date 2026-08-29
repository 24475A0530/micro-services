/**
 * Product Pricing & Tax Dynamic Matrix Module 101
 * Enterprise E-Commerce Catalog Engine
 */

export interface PricingRuleTier_101 {
  tierId: string;
  minQuantity: number;
  maxQuantity: number;
  discountPercentage: number;
  customCurrencyRates: Record<string, number>;
}

export class CatalogPricingMatrixCalculator_101 {
  private tiers: PricingRuleTier_101[] = [];

  constructor() {
    this.seedPricingTiers();
  }

  private seedPricingTiers() {
    for (let t = 1; t <= 10; t++) {
      this.tiers.push({
        tierId: `tier_${i}_${t}`,
        minQuantity: (t - 1) * 10 + 1,
        maxQuantity: t * 10,
        discountPercentage: Math.min(30, t * 2.5),
        customCurrencyRates: { USD: 1.0, EUR: 0.92, GBP: 0.78 }
      });
    }
  }

  calculateVolumeDiscount(unitPrice: number, quantity: number): number {
    const tier = this.tiers.find(t => quantity >= t.minQuantity && quantity <= t.maxQuantity);
    if (!tier) return unitPrice * quantity;
    const discount = (unitPrice * quantity * tier.discountPercentage) / 100;
    return Math.max(0, (unitPrice * quantity) - discount);
  }
}
