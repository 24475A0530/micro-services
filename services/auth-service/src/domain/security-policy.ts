import { UserRole } from '../../../../packages/common/dto';

export interface PasswordPolicyRule {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  preventCommonPasswords: boolean;
}

export interface SecurityPolicyConfig {
  maxFailedLoginAttempts: number;
  lockoutDurationMinutes: number;
  sessionTimeoutMinutes: number;
  requireMfaForAdmin: boolean;
  passwordPolicy: PasswordPolicyRule;
}

export class SecurityPolicyManager {
  private config: SecurityPolicyConfig = {
    maxFailedLoginAttempts: 5,
    lockoutDurationMinutes: 15,
    sessionTimeoutMinutes: 60,
    requireMfaForAdmin: true,
    passwordPolicy: {
      minLength: 10,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      preventCommonPasswords: true
    }
  };

  validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const p = this.config.passwordPolicy;

    if (password.length < p.minLength) {
      errors.push(`Password must be at least ${p.minLength} characters long.`);
    }
    if (p.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter.');
    }
    if (p.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter.');
    }
    if (p.requireNumbers && !/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number.');
    }
    if (p.requireSpecialChars && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character.');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  isLockoutRequired(failedAttempts: number): boolean {
    return failedAttempts >= this.config.maxFailedLoginAttempts;
  }
}
