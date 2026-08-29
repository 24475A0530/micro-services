import { UserRepository } from '../repositories/user.repository';
import { SecurityUtils } from '../../../../packages/common/security';
import { Logger } from '../../../../packages/common/logger';
import { UserRole, AuthenticatedUser } from '../../../../packages/common/dto';
import { EventPublisher, EventTopic } from '../../../../packages/common/events';

export class AuthService {
  private logger = new Logger('AuthService');

  constructor(
    private userRepo: UserRepository,
    private eventBus: EventPublisher
  ) {}

  async register(email: string, password: string, firstName: string, lastName: string, role: UserRole = UserRole.CUSTOMER) {
    const existing = await this.userRepo.findByEmail(email);
    if (existing) {
      throw new Error(`User with email ${email} already exists.`);
    }

    const passwordHash = SecurityUtils.hashPassword(password);
    const user = await this.userRepo.create({
      email,
      passwordHash,
      firstName,
      lastName,
      role,
      permissions: role === UserRole.ADMIN ? ['*'] : ['read:catalog', 'create:order'],
      isActive: true,
      mfaEnabled: false
    });

    this.logger.info(`User registered successfully: ${user.id} (${email})`);

    // Publish UserRegistered event
    await this.eventBus.publish(EventTopic.USER_REGISTERED, {
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role
    });

    const authenticatedUser: AuthenticatedUser = {
      userId: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions
    };

    const token = SecurityUtils.generateMockToken(authenticatedUser);

    return { user: authenticatedUser, token };
  }

  async login(email: string, password: string, ipAddress: string = '127.0.0.1', userAgent: string = 'Browser') {
    const user = await this.userRepo.findByEmail(email);
    if (!user) {
      await this.userRepo.logAudit({ userId: 'unknown', action: 'LOGIN_FAILED', ipAddress, userAgent, metadata: { email } });
      throw new Error('Invalid email or password.');
    }

    const isValid = user.passwordHash === SecurityUtils.hashPassword(password);
    if (!isValid) {
      await this.userRepo.logAudit({ userId: user.id, action: 'LOGIN_FAILED', ipAddress, userAgent });
      throw new Error('Invalid email or password.');
    }

    if (!user.isActive) {
      throw new Error('Account has been deactivated.');
    }

    await this.userRepo.update(user.id, { lastLoginAt: Date.now() });
    await this.userRepo.logAudit({ userId: user.id, action: 'LOGIN_SUCCESS', ipAddress, userAgent });

    await this.eventBus.publish(EventTopic.USER_LOGGED_IN, { userId: user.id, email: user.email, timestamp: Date.now() });

    const authenticatedUser: AuthenticatedUser = {
      userId: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions
    };

    const token = SecurityUtils.generateMockToken(authenticatedUser);

    return { user: authenticatedUser, token };
  }

  async validateToken(token: string) {
    const payload = SecurityUtils.verifyMockToken(token);
    if (!payload) {
      return { isValid: false, user: null };
    }

    const user = await this.userRepo.findById(payload.sub);
    if (!user || !user.isActive) {
      return { isValid: false, user: null };
    }

    return {
      isValid: true,
      user: {
        userId: user.id,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      }
    };
  }

  async getUserProfile(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
    const { passwordHash, ...profile } = user;
    return profile;
  }
}
