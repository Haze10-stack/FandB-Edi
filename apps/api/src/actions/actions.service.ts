import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ActionsService {
  constructor(private prisma: PrismaService) {}

  async create(acting: any, dto: any) {
    const observation = await this.prisma.observation.findFirst({ where: { id: dto.observationId, tenantId: acting.tenantId } });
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

  findAll(acting: any) {
    return this.prisma.correctiveAction.findMany({
      where: { tenantId: acting.tenantId },
      include: { observation: { include: { audit: { include: { outlet: true } } } }, assignedTo: true },
      orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
    });
  }

  async update(acting: any, id: string, dto: any) {
    const action = await this.prisma.correctiveAction.findFirst({ where: { id, tenantId: acting.tenantId } });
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
