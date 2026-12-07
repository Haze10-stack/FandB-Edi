import { vi } from 'vitest';
import { getAssignedOutletIds } from './outlet-access.js';

describe('getAssignedOutletIds', () => {
  const findMany = vi.fn();
  const prisma = {
    userOutletAssignment: { findMany },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns tenant-scoped outlet assignments for a non-admin user', async () => {
    findMany.mockResolvedValue([{ outletId: 'outlet-1' }, { outletId: 'outlet-2' }]);

    await expect(getAssignedOutletIds(prisma, {
      id: 'user-1',
      tenantId: 'tenant-1',
      role: 'AUDITOR',
    })).resolves.toEqual(['outlet-1', 'outlet-2']);

    expect(findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', outlet: { tenantId: 'tenant-1' } },
      select: { outletId: true },
    });
  });

  it('returns null for a super admin without querying assignments', async () => {
    await expect(getAssignedOutletIds(prisma, {
      id: 'admin-1',
      tenantId: 'tenant-1',
      role: 'SUPER_ADMIN',
    })).resolves.toBeNull();

    expect(findMany).not.toHaveBeenCalled();
  });
});
