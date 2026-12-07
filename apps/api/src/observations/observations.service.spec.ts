import { BadRequestException } from '@nestjs/common';
import { vi } from 'vitest';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ObservationsService } from './observations.service.js';

describe('ObservationsService', () => {
  const prisma = {
    userOutletAssignment: {
      findMany: vi.fn().mockResolvedValue([{ outletId: 'outlet-1' }]),
    },
    audit: {
      findFirst: vi.fn().mockResolvedValue({ id: 'audit-1', status: 'IN_PROGRESS' }),
    },
    observation: {
      create: vi.fn().mockResolvedValue({ id: 'observation-1' }),
      findMany: vi.fn().mockResolvedValue([]),
    },
  };
  const service = new ObservationsService(prisma as unknown as PrismaService);
  const auditor = { id: 'auditor-1', tenantId: 'tenant-1', role: 'AUDITOR' };

  beforeEach(() => {
    vi.clearAllMocks();
    prisma.audit.findFirst.mockResolvedValue({ id: 'audit-1', status: 'IN_PROGRESS' });
    prisma.userOutletAssignment.findMany.mockResolvedValue([{ outletId: 'outlet-1' }]);
  });

  it('creates an observation with its author during an active assigned audit', async () => {
    await service.create(auditor, {
      auditId: 'audit-1',
      title: 'Temperature issue',
      description: 'Cold storage was above target.',
      severity: 'HIGH',
    });

    expect(prisma.audit.findFirst).toHaveBeenCalledWith({
      where: {
        id: 'audit-1',
        tenantId: 'tenant-1',
        outletId: { in: ['outlet-1'] },
      },
    });
    expect(prisma.observation.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        tenantId: 'tenant-1',
        auditId: 'audit-1',
        createdById: 'auditor-1',
      }),
    });
  });

  it('rejects auditor observation creation outside an active audit', async () => {
    prisma.audit.findFirst.mockResolvedValue({ id: 'audit-1', status: 'SCHEDULED' });

    await expect(service.create(auditor, {
      auditId: 'audit-1',
      title: 'Temperature issue',
      description: 'Cold storage was above target.',
      severity: 'HIGH',
    })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.observation.create).not.toHaveBeenCalled();
  });

  it('limits auditor observations to their own records and assigned outlets', async () => {
    await service.findAll(auditor);

    expect(prisma.observation.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        tenantId: 'tenant-1',
        audit: { outletId: { in: ['outlet-1'] } },
        createdById: 'auditor-1',
      },
    }));
  });

  it('returns all observations without filters for super admins', async () => {
    await service.findAll({ id: 'admin-1', tenantId: 'tenant-1', role: 'SUPER_ADMIN' });

    expect(prisma.observation.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: {} }));
    expect(prisma.userOutletAssignment.findMany).not.toHaveBeenCalled();
  });
});
