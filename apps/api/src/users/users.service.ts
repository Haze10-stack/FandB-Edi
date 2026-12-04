import { BadRequestException, Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private supabaseAdmin() {
    const url = (process.env.SUPABASE_URL ?? '').replace(/\/rest\/v1\/?$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new BadRequestException('Supabase admin configuration is missing');
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }

  async create(acting: any, dto: any) {
    let authUserId: string | undefined;
    try {
      const { data, error } = await this.supabaseAdmin().auth.admin.createUser({
        email: dto.email,
        password: dto.password,
        email_confirm: true,
        user_metadata: { name: dto.name },
      });
      if (error || !data.user) throw new BadRequestException(error?.message ?? 'Unable to create auth user');
      authUserId = data.user.id;

      const user = await this.prisma.user.create({
        data: {
          id: authUserId,
          tenantId: acting.tenantId,
          email: dto.email,
          name: dto.name,
          role: dto.role,
        },
      });
      if (dto.outletIds?.length) {
        await this.assignOutlets(authUserId, acting.tenantId, dto.outletIds);
      }
      return user;
    } catch (error) {
      if (authUserId) await this.prisma.user.deleteMany({ where: { id: authUserId } }).catch(() => undefined);
      if (authUserId) await this.supabaseAdmin().auth.admin.deleteUser(authUserId).catch(() => undefined);
      throw error;
    }
  }

  findAll(acting: any) {
    return this.prisma.user.findMany({
      where: { tenantId: acting.tenantId },
      include: { outletAssignments: { include: { outlet: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async update(acting: any, id: string, dto: any) {
    const existing = await this.prisma.user.findFirst({ where: { id, tenantId: acting.tenantId } });
    if (!existing) throw new BadRequestException('User not found');
    const user = await this.prisma.user.update({
      where: { id },
      data: {
        name: dto.name,
        role: dto.role,
        isActive: dto.isActive,
      },
    });
    if (dto.outletIds) await this.assignOutlets(id, acting.tenantId, dto.outletIds);
    return user;
  }

  private async assignOutlets(userId: string, tenantId: string, outletIds: string[]) {
    const outlets = await this.prisma.outlet.findMany({
      where: { id: { in: outletIds }, tenantId },
      select: { id: true },
    });
    if (outlets.length !== new Set(outletIds).size) throw new BadRequestException('One or more outlets are invalid');
    await this.prisma.userOutletAssignment.deleteMany({ where: { userId } });
    await this.prisma.userOutletAssignment.createMany({
      data: outlets.map((outlet) => ({ userId, outletId: outlet.id })),
      skipDuplicates: true,
    });
  }
}
