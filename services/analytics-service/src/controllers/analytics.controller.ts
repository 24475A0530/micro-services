import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';

export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  getRevenue = async (req: Request, res: Response) => {
    try {
      const data = await this.analyticsService.getRevenueAnalytics();
      res.status(200).json({
        success: true,
        data,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'REVENUE_ANALYTICS_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getSignups = async (req: Request, res: Response) => {
    try {
      const data = await this.analyticsService.getUserSignupAnalytics();
      res.status(200).json({
        success: true,
        data,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'SIGNUP_ANALYTICS_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getEvents = async (req: Request, res: Response) => {
    try {
      const events = await this.analyticsService.getRawEvents();
      res.status(200).json({
        success: true,
        count: events.length,
        data: events,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: { code: 'EVENTS_FETCH_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
