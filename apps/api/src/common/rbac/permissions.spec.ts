import { getPermissionsForRole, hasPermission, type Role } from './permissions.js';

describe('role permissions', () => {
  it('only allows super admins to create users', () => {
    const roles: Role[] = ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'];

    expect(roles.filter((role) => hasPermission(role, 'user:create'))).toEqual(['SUPER_ADMIN']);
  });

  it('does not allow managers to create audits', () => {
    expect(hasPermission('RESTAURANT_MANAGER', 'audit:create')).toBe(false);
  });

  it('only allows auditors and super admins to create observations', () => {
    expect(hasPermission('AUDITOR', 'observation:create')).toBe(true);
    expect(hasPermission('RESTAURANT_MANAGER', 'observation:create')).toBe(false);
    expect(hasPermission('CLIENT_VIEWER', 'observation:create')).toBe(false);
  });

  it('keeps client viewers read-only for business resources', () => {
    const viewerPermissions = getPermissionsForRole('CLIENT_VIEWER');

    expect(viewerPermissions.some((permission) => /:(create|update|delete|submit|review|close|resolve|flag)$/.test(permission))).toBe(false);
  });
});
