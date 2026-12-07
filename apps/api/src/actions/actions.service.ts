import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { getAssignedOutletIds } from '../common/outlet-access.js';

@Injectable()
export class ActionsService {
  constructor(private prisma: PrismaService) {}

  async create(acting: any, dto: any) {
    const assignedOutletIds = await getAssignedOutletIds(this.prisma, acting);
    const observationWhere: any = {
      id: dto.observationId,
      tenantId: acting.tenantId,
      ...(assignedOutletIds === null ? {} : { audit: { outletId: { in: assignedOutletIds } } }),
    };
    if (acting.role === 'AUDITOR') observationWhere.createdById = acting.id;
    const observation = await this.prisma.observation.findFirst({
      where: observationWhere,
    });
    if (!observation) throw new BadRequestException('Observation not found');
    if (dto.assignedToId) {
      const user = await this.prisma.user.findFirst({ where: { id: dto.assignedToId, tenantId: acting.tenantId } });
      if (!user) throw new BadRequestException('Assigned user not found');
    }
    return this.prisma.correctiveAction.create({
      data: {
        tenantId: acting.tenantId,
        observationId: dto.observationId,
        assignedToId: dto.assignedToId,
        description: dto.description,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      },
    });
  }

  async findAll(acting: any) {
    const assignedOutletIds = await getAssignedOutletIds(this.prisma, acting);
    const observationWhere: any = {};
    if (assignedOutletIds !== null) observationWhere.audit = { outletId: { in: assignedOutletIds } };
    if (acting.role === 'AUDITOR') observationWhere.createdById = acting.id;
    return this.prisma.correctiveAction.findMany({
      where: {
        tenantId: acting.tenantId,
        observation: observationWhere,
      },
      include: { observation: { include: { audit: { include: { outlet: true } } } }, assignedTo: true },
      orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
    });
  }

  async update(acting: any, id: string, dto: any) {
    const assignedOutletIds = await getAssignedOutletIds(this.prisma, acting);
    const observationWhere: any = {};
    if (assignedOutletIds !== null) observationWhere.audit = { outletId: { in: assignedOutletIds } };
    if (acting.role === 'AUDITOR') observationWhere.createdById = acting.id;
    const action = await this.prisma.correctiveAction.findFirst({
      where: {
        id,
        tenantId: acting.tenantId,
        observation: observationWhere,
      },
    });
    if (!action) throw new NotFoundException('Corrective action not found');
    if (acting.role === 'RESTAURANT_MANAGER' && dto.status === 'CLOSED') throw new ForbiddenException('Invalid status');
    const data: any = { ...dto, dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined };
    if (dto.status === 'RESOLVED') {
      data.resolvedAt = new Date();
      data.status = 'RESOLVED';
    }
    if (dto.status === 'OVERDUE') data.status = 'OVERDUE';
    return this.prisma.correctiveAction.update({ where: { id }, data });
  }
}
