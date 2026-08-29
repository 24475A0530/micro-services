import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { Logger } from '../../../../packages/common/logger';

export class AuthController {
  private logger = new Logger('AuthController');

  constructor(private authService: AuthService) {}

  register = async (req: Request, res: Response) => {
    try {
      const { email, password, firstName, lastName, role } = req.body;
      const result = await this.authService.register(email, password, firstName, lastName, role);
      res.status(201).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'REGISTRATION_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const ipAddress = req.ip || '127.0.0.1';
      const userAgent = req.headers['user-agent'] || 'Unknown';
      const result = await this.authService.login(email, password, ipAddress, userAgent);
      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(401).json({
        success: false,
        error: { code: 'AUTHENTICATION_FAILED', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  validateToken = async (req: Request, res: Response) => {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '') || req.body.token;
      const result = await this.authService.validateToken(token);
      res.status(200).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: { code: 'TOKEN_VALIDATION_ERROR', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };

  getProfile = async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.userId || req.params.userId;
      const profile = await this.authService.getUserProfile(userId);
      res.status(200).json({
        success: true,
        data: profile,
        timestamp: new Date().toISOString()
      });
    } catch (err: any) {
      res.status(404).json({
        success: false,
        error: { code: 'PROFILE_NOT_FOUND', message: err.message },
        timestamp: new Date().toISOString()
      });
    }
  };
}
