import { Module } from '@nestjs/common';
import { AuthGuard } from './auth.guard.js';
import { RbacGuard } from './rbac.guard.js';
import { AuthController } from './auth.controller.js';

@Module({
  providers: [AuthGuard, RbacGuard],
  controllers: [AuthController],
  exports: [AuthGuard, RbacGuard],
})
export class AuthModule {}