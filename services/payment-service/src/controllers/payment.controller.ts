import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';

export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  processPayment = async (req: Request, res: Response) => {
    try {
      const { orderId, userId, amount, paymentMethod, currency } = req.body;
      const transaction = await this.paymentService.processPayment(orderId, userId, amount, paymentMethod, currency);
      res.status(200).json({
        success: true,
        data: transaction,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'PAYMENT_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  refundPayment = async (req: Request, res: Response) => {
    try {
      const { transactionId } = req.params;
      const { reason } = req.body;
      const result = await this.paymentService.refundPayment(transactionId, reason || 'Order cancellation');
      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'REFUND_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getLedger = async (req: Request, res: Response) => {
    try {
      const entries = await this.paymentService.getLedger();
      res.status(200).json({
        success: true,
        count: entries.length,
        data: entries,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'LEDGER_FETCH_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getTransaction = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const txn = await this.paymentService.getTransaction(id);
      res.status(200).json({
        success: true,
        data: txn,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(404).json({
        success: false,
        error: { code: 'TRANSACTION_NOT_FOUND', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
