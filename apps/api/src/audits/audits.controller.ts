import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { AuditFrequency, AuditStatus, AuditType, ChecklistItemStatus } from '../../generated/prisma/client.js';
import { GetUser } from '../auth/get-user.decorator.js';
import { RequirePermission } from '../auth/rbac.guard.js';
import { AuditsService } from './audits.service.js';

class CreateAuditDto {
  @IsString() outletId!: string;
  @IsOptional() @IsString() assignedToId?: string;
  @IsString() title!: string;
  @IsEnum(AuditType) type!: (typeof AuditType)[keyof typeof AuditType];
  @IsEnum(AuditFrequency) frequency!: (typeof AuditFrequency)[keyof typeof AuditFrequency];
  @IsOptional() @IsString() scheduledDate?: string;
  @IsOptional() @IsString() notesInternal?: string;
}

class UpdateAuditDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() assignedToId?: string;
  @IsOptional() @IsString() scheduledDate?: string;
  @IsOptional() @IsString() notesInternal?: string;
}

class TransitionDto {
  @IsEnum(AuditStatus) status!: (typeof AuditStatus)[keyof typeof AuditStatus];
}

class ChecklistDto {
  @IsOptional() @IsEnum(ChecklistItemStatus) status?: (typeof ChecklistItemStatus)[keyof typeof ChecklistItemStatus];
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsString() photoUrl?: string;
}

class PhotoDto {
  @IsString() filename!: string;
  @IsString() contentType!: string;
  @IsString() base64!: string;
}

@Controller('audits')
export class AuditsController {
  constructor(private readonly audits: AuditsService) {}

  @Post()
  @RequirePermission('audit:create')
  create(@GetUser() acting: any, @Body() dto: CreateAuditDto) { return this.audits.create(acting, dto); }

  @Get()
  @RequirePermission('audit:read')
  findAll(@GetUser() acting: any) { return this.audits.findAll(acting); }

  @Get(':id')
  @RequirePermission('audit:read')
  findOne(@GetUser() acting: any, @Param('id') id: string) { return this.audits.findOne(acting, id); }

  @Patch(':id')
  @RequirePermission('audit:update')
  update(@GetUser() acting: any, @Param('id') id: string, @Body() dto: UpdateAuditDto) { return this.audits.update(acting, id, dto); }

  @Post(':id/transition')
  @RequirePermission('audit:update')
  transition(@GetUser() acting: any, @Param('id') id: string, @Body() dto: TransitionDto) { return this.audits.transition(acting, id, dto.status); }

  @Patch(':id/checklist/:itemId')
  @RequirePermission('checklist:update')
  updateChecklist(@GetUser() acting: any, @Param('id') id: string, @Param('itemId') itemId: string, @Body() dto: ChecklistDto) {
    return this.audits.updateChecklist(acting, id, itemId, dto);
  }

  @Post(':id/checklist/:itemId/photo')
  @RequirePermission('checklist:update')
  uploadChecklistPhoto(@GetUser() acting: any, @Param('id') id: string, @Param('itemId') itemId: string, @Body() dto: PhotoDto) {
    return this.audits.uploadChecklistPhoto(acting, id, itemId, dto);
  }
}
