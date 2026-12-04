import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { canTransition } from '../common/audit/audit-states.js';
import { createClient } from '@supabase/supabase-js';
import { checklistPhotoPath } from '../common/storage/storage.js';

const CHECKLIST = [
  ['Food Safety', 'Food is stored at the correct temperature'],
  ['Food Safety', 'Raw and cooked foods are separated'],
  ['Hygiene', 'Food handlers wear clean uniforms'],
  ['Hygiene', 'Handwashing stations are stocked'],
  ['Cleaning', 'Kitchen surfaces are clean'],
  ['Cleaning', 'Storage areas are pest-free'],
  ['Stock', 'Stock records match physical inventory'],
  ['Billing', 'Invoices are matched to deliveries'],
];

@Injectable()
export class AuditsService {
  constructor(private prisma: PrismaService) {}

  async create(acting: any, dto: any) {
    const outlet = await this.prisma.outlet.findFirst({ where: { id: dto.outletId, tenantId: acting.tenantId } });
    if (!outlet) throw new BadRequestException('Outlet not found');
    if (dto.assignedToId) {
      const assigned = await this.prisma.user.findFirst({ where: { id: dto.assignedToId, tenantId: acting.tenantId } });
      if (!assigned) throw new BadRequestException('Assigned user not found');
      const assignment = await this.prisma.userOutletAssignment.findUnique({ where: { userId_outletId: { userId: dto.assignedToId, outletId: dto.outletId } } });
      if (!assignment && acting.role !== 'SUPER_ADMIN') throw new BadRequestException('Assigned user is not assigned to this outlet');
    }
    const audit = await this.prisma.$transaction(async (tx) => {
      const createdAudit = await tx.audit.create({
        data: {
          tenantId: acting.tenantId,
          outletId: dto.outletId,
          createdById: acting.id,
          assignedToId: dto.assignedToId,
          title: dto.title,
          type: dto.type,
          frequency: dto.frequency,
          status: dto.scheduledDate ? 'SCHEDULED' : 'DRAFT',
          scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : null,
          notesInternal: dto.notesInternal,
        },
      });
      await tx.checklistItem.createMany({
        data: CHECKLIST.map(([category, question], index) => ({
          tenantId: acting.tenantId,
          auditId: createdAudit.id,
          category,
          question,
          order: index + 1,
          status: 'PENDING',
        })),
      });
      return createdAudit;
    });
    return this.findOne(acting, audit.id);
  }

  findAll(acting: any) {
    const where: any = { tenantId: acting.tenantId };
    if (acting.role === 'AUDITOR') where.OR = [{ assignedToId: acting.id }, { createdById: acting.id }];
    if (acting.role === 'RESTAURANT_MANAGER' || acting.role === 'CLIENT_VIEWER') {
      where.outlet = { userAssignments: { some: { userId: acting.id } } };
    }
    return this.prisma.audit.findMany({
      where,
      include: { outlet: true, assignedTo: true, checklistItems: true, observations: { include: { correctiveActions: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(acting: any, id: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id, tenantId: acting.tenantId },
      include: {
        outlet: true,
        createdBy: true,
        assignedTo: true,
        checklistItems: { orderBy: { order: 'asc' } },
        observations: { include: { correctiveActions: { include: { assignedTo: true } } }, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!audit) throw new NotFoundException('Audit not found');
    if (acting.role === 'AUDITOR' && audit.assignedToId !== acting.id && audit.createdById !== acting.id) throw new ForbiddenException('Audit is outside your assignments');
    if (acting.role === 'RESTAURANT_MANAGER' || acting.role === 'CLIENT_VIEWER') {
      const assignment = await this.prisma.userOutletAssignment.findUnique({ where: { userId_outletId: { userId: acting.id, outletId: audit.outletId } } });
      if (!assignment) throw new ForbiddenException('Audit is outside your outlet assignments');
    }
    const total = audit.checklistItems.length;
    const passed = audit.checklistItems.filter((x) => x.status === 'PASS').length;
    const failed = audit.checklistItems.filter((x) => x.status === 'FAIL').length;
    const na = audit.checklistItems.filter((x) => x.status === 'NA').length;
    const pending = audit.checklistItems.filter((x) => x.status === 'PENDING').length;
    const applicable = passed + failed;
    return { ...audit, score: { total, passed, failed, na, pending, applicable, percent: applicable ? Math.round((passed / applicable) * 100) : null } };
  }

  async update(acting: any, id: string, dto: any) {
    await this.findOne(acting, id);
    return this.prisma.audit.update({
      where: { id },
      data: { title: dto.title, assignedToId: dto.assignedToId, scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : undefined, notesInternal: dto.notesInternal },
    });
  }

  async transition(acting: any, id: string, status: string) {
    const audit = await this.findOne(acting, id);
    if (!canTransition(audit.status as any, status as any, acting.role)) throw new BadRequestException(`Transition ${audit.status} -> ${status} is not allowed`);
    const data: any = { status };
    if (status === 'IN_PROGRESS' && audit.status === 'SCHEDULED') data.startedAt = new Date();
    if (status === 'SUBMITTED') data.submittedAt = new Date();
    if (status === 'REVIEWED') data.reviewedAt = new Date();
    if (status === 'CLOSED') data.closedAt = new Date();
    await this.prisma.audit.update({ where: { id }, data });
    return this.findOne(acting, id);
  }

  async updateChecklist(acting: any, auditId: string, itemId: string, dto: any) {
    await this.findOne(acting, auditId);
    const item = await this.prisma.checklistItem.findFirst({ where: { id: itemId, auditId, tenantId: acting.tenantId } });
    if (!item) throw new NotFoundException('Checklist item not found');
    return this.prisma.checklistItem.update({ where: { id: itemId }, data: dto });
  }

  async uploadChecklistPhoto(acting: any, auditId: string, itemId: string, dto: any) {
    const audit = await this.findOne(acting, auditId);
    const item = audit.checklistItems.find((x: any) => x.id === itemId);
    if (!item) throw new NotFoundException('Checklist item not found');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(dto.contentType)) throw new BadRequestException('Unsupported file type');
    const buffer = Buffer.from(dto.base64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) throw new BadRequestException('File exceeds 5 MB');
    const safeName = dto.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = checklistPhotoPath(acting.tenantId, audit.outletId, auditId, itemId, `${Date.now()}-${safeName}`);
    const url = (process.env.SUPABASE_URL ?? '').replace(/\/rest\/v1\/?$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new BadRequestException('Supabase storage configuration is missing');
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    await supabase.storage.createBucket('audits', { public: false });
    const uploaded = await supabase.storage.from('audits').upload(path, buffer, { contentType: dto.contentType, upsert: false });
    if (uploaded.error) throw new BadRequestException(uploaded.error.message);
    await this.prisma.checklistItem.update({ where: { id: itemId }, data: { photoUrl: path } });
    const signed = await supabase.storage.from('audits').createSignedUrl(path, 3600);
    return { path, signedUrl: signed.data?.signedUrl ?? null };
  }
}
