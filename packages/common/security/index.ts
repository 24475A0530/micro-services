import { UserRole, AuthenticatedUser } from '../dto';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  permissions: string[];
  iat?: number;
  exp?: number;
}

export class SecurityUtils {
  private static SECRET_KEY = 'omniflex_microservices_super_secret_jwt_key_2026';

  static generateMockToken(user: AuthenticatedUser): string {
    const payload: JwtPayload = {
      sub: user.userId,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60)
    };
    return `jwt_mock.${Buffer.from(JSON.stringify(payload)).toString('base64')}.signature_hash`;
  }

  static verifyMockToken(token: string): JwtPayload | null {
    try {
      if (!token || !token.startsWith('jwt_mock.')) return null;
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payloadJson = Buffer.from(parts[1], 'base64').toString('utf-8');
      const payload: JwtPayload = JSON.parse(payloadJson);
      
      if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
        return null; // Expired
      }
      return payload;
    } catch {
      return null;
    }
  }

  static hashPassword(password: string): string {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return `hashed_sha256_${Math.abs(hash)}_${password.length}`;
  }

  static hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
    const hierarchy: Record<UserRole, number> = {
      [UserRole.ADMIN]: 100,
      [UserRole.STORE_MANAGER]: 80,
      [UserRole.WAREHOUSE_OPERATOR]: 60,
      [UserRole.ANALYTICS_VIEWER]: 40,
      [UserRole.CUSTOMER]: 20
    };
    return (hierarchy[userRole] || 0) >= (hierarchy[requiredRole] || 0);
  }
}
