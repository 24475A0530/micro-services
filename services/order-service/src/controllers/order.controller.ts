import { Request, Response } from 'express';
import { OrderService } from '../services/order.service';

export class OrderController {
  constructor(private orderService: OrderService) {}

  createOrder = async (req: Request, res: Response) => {
    try {
      const order = await this.orderService.createOrder(req.body);
      res.status(201).json({
        success: true,
        data: order,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'ORDER_CREATION_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getOrder = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const order = await this.orderService.getOrder(id);
      res.status(200).json({
        success: true,
        data: order,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(404).json({
        success: false,
        error: { code: 'ORDER_NOT_FOUND', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getUserOrders = async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      const orders = await this.orderService.getUserOrders(userId);
      res.status(200).json({
        success: true,
        count: orders.length,
        data: orders,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'USER_ORDERS_FETCH_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getAllOrders = async (req: Request, res: Response) => {
    try {
      const orders = await this.orderService.getAllOrders();
      res.status(200).json({
        success: true,
        count: orders.length,
        data: orders,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'ORDERS_FETCH_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  cancelOrder = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const order = await this.orderService.cancelOrder(id, reason || 'User requested cancellation');
      res.status(200).json({
        success: true,
        data: order,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'ORDER_CANCEL_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
