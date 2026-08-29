import { Request, Response } from 'express';
import { InventoryService } from '../services/inventory.service';

export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  reserveStock = async (req: Request, res: Response) => {
    try {
      const { orderId, items } = req.body;
      const reservation = await this.inventoryService.reserveStock(orderId, items);
      res.status(200).json({
        success: true,
        data: reservation,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'STOCK_RESERVATION_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  releaseStock = async (req: Request, res: Response) => {
    try {
      const { reservationId } = req.params;
      const { reason } = req.body;
      const result = await this.inventoryService.releaseStock(reservationId, reason || 'Manual release');
      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'STOCK_RELEASE_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getStock = async (req: Request, res: Response) => {
    try {
      const { productId } = req.params;
      const stock = await this.inventoryService.getStockByProduct(productId);
      res.status(200).json({
        success: true,
        data: stock,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(404).json({
        success: false,
        error: { code: 'STOCK_NOT_FOUND', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getAllWarehouseStock = async (req: Request, res: Response) => {
    try {
      const stock = await this.inventoryService.getAllWarehouseStock();
      res.status(200).json({
        success: true,
        count: stock.length,
        data: stock,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'INVENTORY_FETCH_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
