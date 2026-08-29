import { UserRole } from '../../../packages/common/dto';

export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  permissions: string[];
  isActive: boolean;
  mfaEnabled: boolean;
  lastLoginAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface SecurityAuditLog {
  id: string;
  userId: string;
  action: 'LOGIN_SUCCESS' | 'LOGIN_FAILED' | 'PASSWORD_CHANGE' | 'ROLE_CHANGE' | 'TOKEN_REFRESH';
  ipAddress: string;
  userAgent: string;
  timestamp: number;
  metadata?: Record<string, any>;
}
