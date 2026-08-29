import { Request, Response, NextFunction } from 'express';
import { SecurityUtils } from '../../packages/common/security';
import { UserRole } from '../../packages/common/dto';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: UserRole;
    permissions: string[];
  };
}

export function authGuard(requiredRole?: UserRole) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Missing or malformed Authorization header.' },
        timestamp: new Date().toISOString()
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const payload = SecurityUtils.verifyMockToken(token);

    if (!payload) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'JWT token is invalid or expired.' },
        timestamp: new Date().toISOString()
      });
    }

    if (requiredRole && !SecurityUtils.hasRole(payload.role, requiredRole)) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: `Insufficient permissions. Required role: ${requiredRole}` },
        timestamp: new Date().toISOString()
      });
    }

    req.user = {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions
    };

    next();
  };
}
