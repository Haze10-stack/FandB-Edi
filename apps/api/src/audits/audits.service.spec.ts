import { vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditsService } from './audits.service.js';

describe('AuditsService.create', () => {
  const transaction = {
    audit: {
      create: vi.fn().mockResolvedValue({ id: 'audit-1' }),
    },
    checklistItem: {
      createMany: vi.fn().mockResolvedValue({ count: 8 }),
    },
  };

  const prisma = {
    outlet: {
      findFirst: vi.fn().mockResolvedValue({ id: 'outlet-1' }),
    },
    audit: {
      findFirst: vi.fn().mockResolvedValue({
        id: 'audit-1',
        assignedToId: null,
        createdById: 'admin-1',
        status: 'DRAFT',
        checklistItems: [],
      }),
    },
    $transaction: vi.fn(
      async (callback: (tx: typeof transaction) => Promise<unknown>) =>
        callback(transaction),
    ),
  };

  const service = new AuditsService(prisma as unknown as PrismaService);
  const acting = { id: 'admin-1', tenantId: 'tenant-1', role: 'SUPER_ADMIN' };
  const dto = {
    outletId: 'outlet-1',
    title: 'Kitchen audit',
    type: 'FULL',
    frequency: 'AD_HOC',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates the audit and checklist using the same transaction client', async () => {
    await service.create(acting, dto);

    expect(prisma.$transaction).toHaveBeenCalledOnce();
    expect(transaction.audit.create).toHaveBeenCalledOnce();
    expect(transaction.checklistItem.createMany).toHaveBeenCalledOnce();
  });

  it('propagates checklist seeding failures without returning an audit', async () => {
    const error = new Error('Checklist insert failed');
    transaction.checklistItem.createMany.mockRejectedValueOnce(error);

    await expect(service.create(acting, dto)).rejects.toBe(error);
    expect(prisma.audit.findFirst).not.toHaveBeenCalled();
  });
});
