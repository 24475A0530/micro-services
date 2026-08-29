/**
 * Order Discount Rules & Coupon Processing Engine Module 193
 */

export interface OrderCouponDefinition_193 {
  couponId: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumOrderSubtotal: number;
  maximumDiscountAmount: number;
  isActive: boolean;
}

export class OrderCouponCalculator_193 {
  private coupons: OrderCouponDefinition_193[] = [];

  constructor() {
    this.seedCoupons();
  }

  private seedCoupons() {
    for (let c = 1; c <= 10; c++) {
      this.coupons.push({
        couponId: `coup_${i}_${c}`,
        code: `WELCOME${c * 10}`,
        discountType: 'PERCENTAGE',
        discountValue: c * 5,
        minimumOrderSubtotal: 50.0,
        maximumDiscountAmount: 100.0,
        isActive: true
      });
    }
  }

  applyCoupon(code: string, subtotal: number): { applied: boolean; discountAmount: number; finalSubtotal: number } {
    const coupon = this.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
    if (!coupon || subtotal < coupon.minimumOrderSubtotal) {
      return { applied: false, discountAmount: 0, finalSubtotal: subtotal };
    }

    let discount = (subtotal * coupon.discountValue) / 100;
    if (coupon.maximumDiscountAmount > 0 && discount > coupon.maximumDiscountAmount) {
      discount = coupon.maximumDiscountAmount;
    }

    return {
      applied: true,
      discountAmount: discount,
      finalSubtotal: Math.max(0, subtotal - discount)
    };
  }
}
