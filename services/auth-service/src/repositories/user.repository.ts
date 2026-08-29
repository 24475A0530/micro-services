import { UserEntity, SecurityAuditLog } from '../models/user.model';
import { UserRole } from '../../../../packages/common/dto';
import { SecurityUtils } from '../../../../packages/common/security';

export class UserRepository {
  private users = new Map<string, UserEntity>();
  private auditLogs: SecurityAuditLog[] = [];

  constructor() {
    this.seedDefaultUsers();
  }

  private seedDefaultUsers() {
    const adminUser: UserEntity = {
      id: 'usr_admin_001',
      email: 'admin@omniflex.io',
      passwordHash: SecurityUtils.hashPassword('Admin@12345'),
      firstName: 'System',
      lastName: 'Administrator',
      role: UserRole.ADMIN,
      permissions: ['*'],
      isActive: true,
      mfaEnabled: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const customerUser: UserEntity = {
      id: 'usr_cust_001',
      email: 'customer@omniflex.io',
      passwordHash: SecurityUtils.hashPassword('Customer@12345'),
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.CUSTOMER,
      permissions: ['read:catalog', 'create:order', 'read:own_order'],
      isActive: true,
      mfaEnabled: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const managerUser: UserEntity = {
      id: 'usr_mgr_001',
      email: 'manager@omniflex.io',
      passwordHash: SecurityUtils.hashPassword('Manager@12345'),
      firstName: 'Alice',
      lastName: 'Smith',
      role: UserRole.STORE_MANAGER,
      permissions: ['read:catalog', 'write:catalog', 'read:orders', 'read:analytics'],
      isActive: true,
      mfaEnabled: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.users.set(adminUser.id, adminUser);
    this.users.set(customerUser.id, customerUser);
    this.users.set(managerUser.id, managerUser);
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.users.get(id) || null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === email.toLowerCase()) {
        return user;
      }
    }
    return null;
  }

  async create(user: Omit<UserEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserEntity> {
    const newUser: UserEntity = {
      ...user,
      id: `usr_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async update(id: string, updates: Partial<UserEntity>): Promise<UserEntity | null> {
    const existing = await this.findById(id);
    if (!existing) return null;
    const updated: UserEntity = {
      ...existing,
      ...updates,
      updatedAt: Date.now()
    };
    this.users.set(id, updated);
    return updated;
  }

  async logAudit(audit: Omit<SecurityAuditLog, 'id' | 'timestamp'>): Promise<SecurityAuditLog> {
    const log: SecurityAuditLog = {
      ...audit,
      id: `audit_${Math.random().toString(36).substring(2, 11)}`,
      timestamp: Date.now()
    };
    this.auditLogs.push(log);
    return log;
  }

  async getAuditLogs(userId?: string): Promise<SecurityAuditLog[]> {
    if (userId) {
      return this.auditLogs.filter(log => log.userId === userId);
    }
    return this.auditLogs;
  }
}
