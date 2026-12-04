import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { GetUser } from '../auth/get-user.decorator.js';
import { RequirePermission } from '../auth/rbac.guard.js';
import { UserRole } from '../../generated/prisma/client.js';
import { UsersService } from './users.service.js';

class CreateUserDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
  @IsString() name!: string;
  @IsEnum(UserRole) role!: (typeof UserRole)[keyof typeof UserRole];
  @IsOptional() @IsString({ each: true }) outletIds?: string[];
}

class UpdateUserDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsEnum(UserRole) role?: (typeof UserRole)[keyof typeof UserRole];
  @IsOptional() outletIds?: string[];
  @IsOptional() isActive?: boolean;
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  @RequirePermission('user:create')
  create(@GetUser() acting: any, @Body() dto: CreateUserDto) {
    return this.users.create(acting, dto);
  }

  @Get()
  @RequirePermission('user:read')
  findAll(@GetUser() acting: any) {
    return this.users.findAll(acting);
  }

  @Patch(':id')
  @RequirePermission('user:update')
  update(@GetUser() acting: any, @Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(acting, id, dto);
  }
}
