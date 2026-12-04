export const ROLES = [
  'SUPER_ADMIN',
  'AUDITOR',
  'RESTAURANT_MANAGER',
  'CLIENT_VIEWER',
] as const;

export type Role = (typeof ROLES)[number];

export const PERMISSIONS = {
  'tenant:create': ['SUPER_ADMIN'],
  'tenant:read':   ['SUPER_ADMIN'],
  'tenant:update': ['SUPER_ADMIN'],
  'tenant:delete': ['SUPER_ADMIN'],

  'brand:create': ['SUPER_ADMIN', 'AUDITOR'],
  'brand:read':   ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'],
  'brand:update': ['SUPER_ADMIN', 'AUDITOR'],
  'brand:delete': ['SUPER_ADMIN'],

  'outlet:create': ['SUPER_ADMIN', 'AUDITOR'],
  'outlet:read':   ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'],
  'outlet:update': ['SUPER_ADMIN', 'AUDITOR'],
  'outlet:delete': ['SUPER_ADMIN'],

  'user:create': ['SUPER_ADMIN', 'AUDITOR'],
  'user:read':   ['SUPER_ADMIN', 'AUDITOR'],
  'user:update': ['SUPER_ADMIN'],
  'user:delete': ['SUPER_ADMIN'],

  'audit:create':  ['SUPER_ADMIN', 'AUDITOR'],
  'audit:read':    ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'],
  'audit:update':  ['SUPER_ADMIN', 'AUDITOR'],
  'audit:delete':  ['SUPER_ADMIN'],
  'audit:submit':  ['SUPER_ADMIN', 'AUDITOR'],
  'audit:review':  ['SUPER_ADMIN', 'AUDITOR'],
  'audit:close':   ['SUPER_ADMIN'],

  'checklist:create': ['SUPER_ADMIN', 'AUDITOR'],
  'checklist:read':   ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'],
  'checklist:update': ['SUPER_ADMIN', 'AUDITOR'],

  'observation:create': ['SUPER_ADMIN', 'AUDITOR'],
  'observation:read':   ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'],
  'observation:update': ['SUPER_ADMIN', 'AUDITOR'],

  'corrective_action:create':  ['SUPER_ADMIN', 'AUDITOR'],
  'corrective_action:read':    ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER'],
  'corrective_action:update':  ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER'],
  'corrective_action:resolve': ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER'],

  'invoice:create': ['SUPER_ADMIN', 'AUDITOR'],
  'invoice:read':   ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER'],
  'invoice:update': ['SUPER_ADMIN', 'AUDITOR'],
  'invoice:flag':   ['SUPER_ADMIN', 'AUDITOR'],

  'report:generate': ['SUPER_ADMIN', 'AUDITOR'],
  'report:read':     ['SUPER_ADMIN', 'AUDITOR', 'RESTAURANT_MANAGER', 'CLIENT_VIEWER'],

  'template:create': ['SUPER_ADMIN', 'AUDITOR'],
  'template:read':   ['SUPER_ADMIN', 'AUDITOR'],
  'template:update': ['SUPER_ADMIN', 'AUDITOR'],
  'template:delete': ['SUPER_ADMIN'],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(role: Role, permission: Permission): boolean {
  const allowed = PERMISSIONS[permission] as readonly string[];
  return allowed.includes(role);
}

export function getPermissionsForRole(role: Role): Permission[] {
  return (Object.keys(PERMISSIONS) as Permission[]).filter((p) =>
    hasPermission(role, p),
  );
}

export const ROLE_META: Record<Role, { label: string; description: string }> = {
  SUPER_ADMIN: {
    label: 'Super Admin',
    description: 'Fusioncore internal. Full access across all tenants.',
  },
  AUDITOR: {
    label: 'Auditor',
    description: 'Fusioncore internal. Conducts audits for assigned outlets.',
  },
  RESTAURANT_MANAGER: {
    label: 'Restaurant Manager',
    description: 'Client-side. Can view audits and resolve corrective actions.',
  },
  CLIENT_VIEWER: {
    label: 'Client Viewer',
    description: 'Client-side read-only. Dashboard and reports only.',
  },
};