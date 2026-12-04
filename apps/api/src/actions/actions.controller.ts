import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CorrectiveActionStatus } from '../../generated/prisma/client.js';
import { GetUser } from '../auth/get-user.decorator.js';
import { RequirePermission } from '../auth/rbac.guard.js';
import { ActionsService } from './actions.service.js';

class ActionDto {
  @IsString() observationId!: string;
  @IsString() description!: string;
  @IsOptional() @IsString() assignedToId?: string;
  @IsOptional() @IsString() dueDate?: string;
}

class ActionUpdateDto {
  @IsOptional() @IsEnum(CorrectiveActionStatus) status?: (typeof CorrectiveActionStatus)[keyof typeof CorrectiveActionStatus];
  @IsOptional() @IsString() resolvedNote?: string;
  @IsOptional() @IsString() assignedToId?: string;
  @IsOptional() @IsString() dueDate?: string;
}

@Controller('corrective-actions')
export class ActionsController {
  constructor(private readonly actions: ActionsService) {}

  @Post()
  @RequirePermission('corrective_action:create')
  create(@GetUser() acting: any, @Body() dto: ActionDto) { return this.actions.create(acting, dto); }

  @Get()
  @RequirePermission('corrective_action:read')
  findAll(@GetUser() acting: any) { return this.actions.findAll(acting); }

  @Patch(':id')
  @RequirePermission('corrective_action:update')
  update(@GetUser() acting: any, @Param('id') id: string, @Body() dto: ActionUpdateDto) { return this.actions.update(acting, id, dto); }
}
