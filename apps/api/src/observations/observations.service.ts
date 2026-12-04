import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { createClient } from '@supabase/supabase-js';
import { observationPhotoPath } from '../common/storage/storage.js';

@Injectable()
export class ObservationsService {
  constructor(private prisma: PrismaService) {}

  async create(acting: any, dto: any) {
    const audit = await this.prisma.audit.findFirst({ where: { id: dto.auditId, tenantId: acting.tenantId } });
    if (!audit) throw new BadRequestException('Audit not found');
    return this.prisma.observation.create({
      data: { tenantId: acting.tenantId, auditId: dto.auditId, title: dto.title, description: dto.description, severity: dto.severity, photoUrls: dto.photoUrls ?? [] },
    });
  }

  findAll(acting: any) {
    return this.prisma.observation.findMany({
      where: { tenantId: acting.tenantId },
      include: { audit: { include: { outlet: true } }, correctiveActions: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(acting: any, id: string, dto: any) {
    const observation = await this.prisma.observation.findFirst({ where: { id, tenantId: acting.tenantId } });
    if (!observation) throw new NotFoundException('Observation not found');
    return this.prisma.observation.update({ where: { id }, data: dto });
  }

  async uploadPhoto(acting: any, id: string, dto: any) {
    const observation = await this.prisma.observation.findFirst({
      where: { id, tenantId: acting.tenantId },
      include: { audit: true },
    });
    if (!observation) throw new NotFoundException('Observation not found');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(dto.contentType)) throw new BadRequestException('Unsupported file type');
    const buffer = Buffer.from(dto.base64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) throw new BadRequestException('File exceeds 5 MB');
    const safeName = dto.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = observationPhotoPath(acting.tenantId, observation.audit.outletId, observation.auditId, id, `${Date.now()}-${safeName}`);
    const url = (process.env.SUPABASE_URL ?? '').replace(/\/rest\/v1\/?$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new BadRequestException('Supabase storage configuration is missing');
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    await supabase.storage.createBucket('audits', { public: false });
    const uploaded = await supabase.storage.from('audits').upload(path, buffer, { contentType: dto.contentType, upsert: false });
    if (uploaded.error) throw new BadRequestException(uploaded.error.message);
    await this.prisma.observation.update({ where: { id }, data: { photoUrls: [...observation.photoUrls, path] } });
    const signed = await supabase.storage.from('audits').createSignedUrl(path, 3600);
    return { path, signedUrl: signed.data?.signedUrl ?? null };
  }
}
