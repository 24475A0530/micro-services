import { Request, Response } from 'express';
import { NotificationService } from '../services/notification.service';

export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  sendNotification = async (req: Request, res: Response) => {
    try {
      const { recipientId, channel, templateId, subject, body } = req.body;
      const notif = await this.notificationService.sendNotification(recipientId, channel, templateId, subject, body);
      res.status(201).json({
        success: true,
        data: notif,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'NOTIFICATION_SEND_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getRecipientNotifications = async (req: Request, res: Response) => {
    try {
      const { recipientId } = req.params;
      const notifications = await this.notificationService.getRecipientNotifications(recipientId);
      res.status(200).json({
        success: true,
        count: notifications.length,
        data: notifications,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'NOTIFICATION_FETCH_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getAllNotifications = async (req: Request, res: Response) => {
    try {
      const notifications = await this.notificationService.getAllNotifications();
      res.status(200).json({
        success: true,
        count: notifications.length,
        data: notifications,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'NOTIFICATIONS_FETCH_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
