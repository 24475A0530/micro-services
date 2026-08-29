/**
 * Order Domain Module Batch 13
 * Shipping Cost Matrix, Tax Estimators & Advanced Saga Rules
 */

export interface ShippingMatrixEntry_13 {
  regionCode: string;
  baseRate: number;
  weightPerKgRate: number;
  expressSurcharge: number;
  freeShippingThreshold: number;
}

export interface TaxCalculationDetail_13 {
  stateProvince: string;
  stateTaxRate: number;
  localTaxRate: number;
  totalTaxPercentage: number;
  calculatedTaxAmount: number;
}

export class OrderFulfillmentCalculator_13 {
  private shippingMatrix = new Map<string, ShippingMatrixEntry_13>();

  constructor() {
    this.seedShippingRates();
  }

  private seedShippingRates() {
    const regions = ['US_EAST', 'US_WEST', 'EU_WEST', 'APAC_SOUTH', 'LATAM_NORTH'];
    regions.forEach((reg, idx) => {
      this.shippingMatrix.set(reg, {
        regionCode: reg,
        baseRate: 9.99 + (idx * 2),
        weightPerKgRate: 1.5,
        expressSurcharge: 15.00,
        freeShippingThreshold: 150.00
      });
    });
  }

  calculateShippingCost(region: string, totalWeightKg: number, orderSubtotal: number, isExpress: boolean): number {
    const rate = this.shippingMatrix.get(region) || { regionCode: 'DEFAULT', baseRate: 12.99, weightPerKgRate: 2.0, expressSurcharge: 20.0, freeShippingThreshold: 200.0 };

    if (orderSubtotal >= rate.freeShippingThreshold && !isExpress) {
      return 0.00;
    }

    let cost = rate.baseRate + (totalWeightKg * rate.weightPerKgRate);
    if (isExpress) {
      cost += rate.expressSurcharge;
    }
    return Math.round(cost * 100) / 100;
  }

  calculateTax(subtotal: number, stateProvince: string): TaxCalculationDetail_13 {
    const rates: Record<string, number> = {
      CA: 0.0825,
      NY: 0.08875,
      TX: 0.0625,
      FL: 0.0600,
      WA: 0.0650
    };

    const rate = rates[stateProvince] || 0.0700;
    const calculatedTaxAmount = Math.round(subtotal * rate * 100) / 100;

    return {
      stateProvince,
      stateTaxRate: rate,
      localTaxRate: 0.015,
      totalTaxPercentage: (rate + 0.015) * 100,
      calculatedTaxAmount
    };
  }
}
