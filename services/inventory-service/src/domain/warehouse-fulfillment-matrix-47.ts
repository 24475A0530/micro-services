/**
 * Multi-Warehouse Fulfillment & Stock Matrix Module 47
 * Stock Allocation & Safety Stock Tracking
 */

export interface WarehouseFulfillmentCenter_47 {
  centerId: string;
  centerName: string;
  countryCode: string;
  postalCodePrefixes: string[];
  maxDailyPackageCapacity: number;
  currentPackageCount: number;
  isOperatingNormally: boolean;
}

export class WarehouseFulfillmentRouter_47 {
  private centers: WarehouseFulfillmentCenter_47[] = [];

  constructor() {
    this.seedFulfillmentCenters();
  }

  private seedFulfillmentCenters() {
    this.centers = [
      {
        centerId: 'center_east_01',
        centerName: 'US East Coast Fulfillment Hub',
        countryCode: 'US',
        postalCodePrefixes: ['0', '1', '2', '3'],
        maxDailyPackageCapacity: 15000,
        currentPackageCount: 4200,
        isOperatingNormally: true
      },
      {
        centerId: 'center_west_01',
        centerName: 'US West Coast Fulfillment Hub',
        countryCode: 'US',
        postalCodePrefixes: ['7', '8', '9'],
        maxDailyPackageCapacity: 12000,
        currentPackageCount: 3800,
        isOperatingNormally: true
      }
    ];
  }

  selectOptimalWarehouse(destinationPostalCode: string): WarehouseFulfillmentCenter_47 {
    const firstDigit = destinationPostalCode.charAt(0);
    const matched = this.centers.find(c => c.isOperatingNormally && c.postalCodePrefixes.includes(firstDigit));
    return matched || this.centers[0];
  }
}
