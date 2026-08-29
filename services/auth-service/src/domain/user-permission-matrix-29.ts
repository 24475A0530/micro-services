/**
 * User Permission & Access Control Matrix Module 29
 * Enterprise Security Engine & Audit Lifecycle
 */
import { UserRole } from '../../../../packages/common/dto';

export interface ExtendedPermission_29 {
  permissionId: string;
  resource: string;
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXECUTE' | 'APPROVE';
  grantedRoles: UserRole[];
  description: string;
  auditRequired: boolean;
}

export interface SecuritySessionContext_29 {
  sessionToken: string;
  userId: string;
  role: UserRole;
  clientIp: string;
  userAgent: string;
  loginTime: number;
  lastActivityTime: number;
  permissionsList: string[];
}

export class UserPermissionMatrixEngine_29 {
  private permissions: ExtendedPermission_29[] = [];

  constructor() {
    this.initializePermissionDefinitions();
  }

  private initializePermissionDefinitions() {
    const resources = ['USERS', 'ORDERS', 'CATALOG', 'INVENTORY', 'PAYMENTS', 'ANALYTICS', 'AUDIT_LOGS', 'SETTINGS'];
    const actions: Array<'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'EXECUTE' | 'APPROVE'> = ['CREATE', 'READ', 'UPDATE', 'DELETE', 'EXECUTE', 'APPROVE'];

    let count = 0;
    for (const r of resources) {
      for (const a of actions) {
        count++;
        this.permissions.push({
          permissionId: `perm_${r.toLowerCase()}_${a.toLowerCase()}_${count}`,
          resource: r,
          action: a,
          grantedRoles: a === 'READ' ? [UserRole.CUSTOMER, UserRole.STORE_MANAGER, UserRole.ADMIN] : [UserRole.ADMIN],
          description: `Grants permission to ${a} resource ${r}`,
          auditRequired: a !== 'READ'
        });
      }
    }
  }

  hasPermission(role: UserRole, resource: string, action: string): boolean {
    if (role === UserRole.ADMIN) return true;
    const perm = this.permissions.find(p => p.resource === resource && p.action === action);
    return perm ? perm.grantedRoles.includes(role) : false;
  }

  getAuditRequiredPermissions(): ExtendedPermission_29[] {
    return this.permissions.filter(p => p.auditRequired);
  }
}
