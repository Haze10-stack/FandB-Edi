import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { getAssignedOutletIds } from '../common/outlet-access.js';

@Injectable()
export class OutletsService {
  constructor(private prisma: PrismaService) {}

  async create(acting: any, dto: any) {
    let brandId = dto.brandId;
    if (brandId) {
      const brand = await this.prisma.brand.findFirst({ where: { id: brandId, tenantId: acting.tenantId } });
      if (!brand) throw new BadRequestException('Brand not found');
    } else {
      let brand = await this.prisma.brand.findFirst({ where: { tenantId: acting.tenantId } });
      if (!brand) brand = await this.prisma.brand.create({ data: { tenantId: acting.tenantId, name: 'Default Brand' } });
      brandId = brand.id;
    }
    return this.prisma.outlet.create({
      data: { tenantId: acting.tenantId, brandId, name: dto.name, address: dto.address, city: dto.city, isActive: dto.isActive ?? true },
    });
  }

  async findAll(acting: any) {
    const assignedOutletIds = await getAssignedOutletIds(this.prisma, acting);
    return this.prisma.outlet.findMany({
      where: {
        tenantId: acting.tenantId,
        ...(assignedOutletIds === null ? {} : { id: { in: assignedOutletIds } }),
      },
      include: { brand: true, _count: { select: { audits: true, userAssignments: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(acting: any, id: string) {
    const assignedOutletIds = await getAssignedOutletIds(this.prisma, acting);
    if (assignedOutletIds !== null && !assignedOutletIds.includes(id)) {
      throw new NotFoundException('Outlet not found');
    }
    const outlet = await this.prisma.outlet.findFirst({
      where: { id, tenantId: acting.tenantId },
      include: { brand: true, audits: { orderBy: { createdAt: 'desc' }, take: 20 }, userAssignments: { include: { user: true } } },
    });
    if (!outlet) throw new NotFoundException('Outlet not found');
    return outlet;
  }

  async update(acting: any, id: string, dto: any) {
    await this.findOne(acting, id);
    return this.prisma.outlet.update({
      where: { id },
      data: { name: dto.name, address: dto.address, city: dto.city, isActive: dto.isActive },
    });
  }

  async assignUsers(acting: any, outletId: string, userIds: string[]) {
    await this.findOne(acting, outletId);
    const users = await this.prisma.user.findMany({ where: { id: { in: userIds }, tenantId: acting.tenantId }, select: { id: true } });
    if (users.length !== new Set(userIds).size) throw new BadRequestException('One or more users are invalid');
    await this.prisma.userOutletAssignment.deleteMany({ where: { outletId } });
    await this.prisma.userOutletAssignment.createMany({
      data: users.map((user) => ({ userId: user.id, outletId })),
      skipDuplicates: true,
    });
    return { success: true };
  }
}
