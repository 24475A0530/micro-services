/**
 * Catalog Domain Module Batch 10
 * Taxonomy, Search Query Builder, Pricing Rules & Variant Matrices
 */

export interface PricingRule_10 {
  ruleId: string;
  name: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'BUY_X_GET_Y';
  discountValue: number;
  appliesToCategory: string;
  minQuantity: number;
  startDate: number;
  endDate: number;
  priority: number;
}

export interface ProductSearchFacet_10 {
  fieldName: string;
  displayName: string;
  facetValues: Array<{
    value: string;
    count: number;
    isSelected: boolean;
  }>;
}

export class ProductSearchEngine_10 {
  private facets: ProductSearchFacet_10[] = [];
  private pricingRules: PricingRule_10[] = [];

  constructor() {
    this.initFacets();
  }

  private initFacets() {
    this.facets = [
      {
        fieldName: 'category',
        displayName: 'Product Category',
        facetValues: [
          { value: 'Electronics', count: 45, isSelected: false },
          { value: 'Apparel', count: 120, isSelected: false },
          { value: 'Home & Kitchen', count: 85, isSelected: false }
        ]
      },
      {
        fieldName: 'brand',
        displayName: 'Brand Manufacturer',
        facetValues: [
          { value: 'OmniFlex Tech', count: 90, isSelected: false },
          { value: 'OmniStyle Fashion', count: 110, isSelected: false }
        ]
      }
    ];

    for (let r = 1; r <= 15; r++) {
      this.pricingRules.push({
        ruleId: `price_rule_${r}`,
        name: `Promotional Pricing Tier ${r}`,
        discountType: 'PERCENTAGE',
        discountValue: r * 2,
        appliesToCategory: 'cat_electronics',
        minQuantity: 1,
        startDate: Date.now() - 86400000,
        endDate: Date.now() + (30 * 86400000),
        priority: r
      });
    }
  }

  calculateDiscountedPrice(basePrice: number, categoryId: string, quantity: number): { finalPrice: number; discountApplied: number } {
    let bestDiscount = 0;

    for (const rule of this.pricingRules) {
      if (rule.appliesToCategory === categoryId && quantity >= rule.minQuantity) {
        const currentDiscount = (basePrice * rule.discountValue) / 100;
        if (currentDiscount > bestDiscount) {
          bestDiscount = currentDiscount;
        }
      }
    }

    return {
      finalPrice: Math.max(0, basePrice - bestDiscount),
      discountApplied: bestDiscount
    };
  }

  getAvailableFacets(): ProductSearchFacet_10[] {
    return this.facets;
  }
}
