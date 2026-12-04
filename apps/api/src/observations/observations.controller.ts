import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { IsArray, IsEnum, IsOptional, IsString } from 'class-validator';
import { ObservationSeverity } from '../../generated/prisma/client.js';
import { GetUser } from '../auth/get-user.decorator.js';
import { RequirePermission } from '../auth/rbac.guard.js';
import { ObservationsService } from './observations.service.js';

class ObservationDto {
  @IsString() auditId!: string;
  @IsString() title!: string;
  @IsString() description!: string;
  @IsEnum(ObservationSeverity) severity!: (typeof ObservationSeverity)[keyof typeof ObservationSeverity];
  @IsOptional() @IsArray() @IsString({ each: true }) photoUrls?: string[];
}

class UpdateObservationDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(ObservationSeverity) severity?: (typeof ObservationSeverity)[keyof typeof ObservationSeverity];
}

class PhotoDto {
  @IsString() filename!: string;
  @IsString() contentType!: string;
  @IsString() base64!: string;
}

@Controller('observations')
export class ObservationsController {
  constructor(private readonly observations: ObservationsService) {}

  @Post()
  @RequirePermission('observation:create')
  create(@GetUser() acting: any, @Body() dto: ObservationDto) { return this.observations.create(acting, dto); }

  @Get()
  @RequirePermission('observation:read')
  findAll(@GetUser() acting: any) { return this.observations.findAll(acting); }

  @Patch(':id')
  @RequirePermission('observation:update')
  update(@GetUser() acting: any, @Param('id') id: string, @Body() dto: UpdateObservationDto) {
    return this.observations.update(acting, id, dto);
  }

  @Post(':id/photo')
  @RequirePermission('observation:update')
  uploadPhoto(@GetUser() acting: any, @Param('id') id: string, @Body() dto: PhotoDto) {
    return this.observations.uploadPhoto(acting, id, dto);
  }
}
