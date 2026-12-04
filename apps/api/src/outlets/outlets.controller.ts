import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import { GetUser } from '../auth/get-user.decorator.js';
import { RequirePermission } from '../auth/rbac.guard.js';
import { OutletsService } from './outlets.service.js';

class OutletDto {
  @IsString() name!: string;
  @IsOptional() @IsString() brandId?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

class AssignOutletUsersDto {
  @IsArray() @IsString({ each: true }) userIds!: string[];
}

@Controller('outlets')
export class OutletsController {
  constructor(private readonly outlets: OutletsService) {}

  @Post()
  @RequirePermission('outlet:create')
  create(@GetUser() acting: any, @Body() dto: OutletDto) {
    return this.outlets.create(acting, dto);
  }

  @Get()
  @RequirePermission('outlet:read')
  findAll(@GetUser() acting: any) {
    return this.outlets.findAll(acting);
  }

  @Get(':id')
  @RequirePermission('outlet:read')
  findOne(@GetUser() acting: any, @Param('id') id: string) {
    return this.outlets.findOne(acting, id);
  }

  @Patch(':id')
  @RequirePermission('outlet:update')
  update(@GetUser() acting: any, @Param('id') id: string, @Body() dto: OutletDto) {
    return this.outlets.update(acting, id, dto);
  }

  @Post(':id/assign')
  @RequirePermission('outlet:update')
  assignUsers(@GetUser() acting: any, @Param('id') id: string, @Body() dto: AssignOutletUsersDto) {
    return this.outlets.assignUsers(acting, id, dto.userIds);
  }
}
