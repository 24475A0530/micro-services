/**
 * Inventory Domain Module Batch 10
 * Multi-Warehouse Rack Matrices & Reorder Point Estimators
 */

export interface WarehouseRackLocation_10 {
  warehouseId: string;
  aisleNumber: number;
  rackNumber: number;
  shelfNumber: number;
  binCode: string;
  maxWeightCapacityKg: number;
  currentWeightKg: number;
  isHazardousMaterialApproved: boolean;
}

export class SafetyStockEstimator_10 {
  calculateReorderPoint(avgDailySales: number, leadTimeDays: number, maxDailySales: number, maxLeadTimeDays: number): { reorderPoint: number; safetyStock: number } {
    const safetyStock = (maxDailySales * maxLeadTimeDays) - (avgDailySales * leadTimeDays);
    const reorderPoint = (avgDailySales * leadTimeDays) + safetyStock;
    return {
      safetyStock: Math.max(0, Math.ceil(safetyStock)),
      reorderPoint: Math.max(0, Math.ceil(reorderPoint))
    };
  }

  generateWarehouseGrid(warehouseId: string, aisles: number, racksPerAisle: number): WarehouseRackLocation_10[] {
    const grid: WarehouseRackLocation_10[] = [];
    for (let a = 1; a <= aisles; a++) {
      for (let r = 1; r <= racksPerAisle; r++) {
        grid.push({
          warehouseId,
          aisleNumber: a,
          rackNumber: r,
          shelfNumber: 1 + (r % 4),
          binCode: `BIN-A${a}-R${r}`,
          maxWeightCapacityKg: 500,
          currentWeightKg: 120,
          isHazardousMaterialApproved: a === 1
        });
      }
    }
    return grid;
  }
}
