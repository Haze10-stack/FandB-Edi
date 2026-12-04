import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthGuard } from './auth/auth.guard.js';
import { RbacGuard } from './auth/rbac.guard.js';
import { UsersModule } from './users/users.module.js';
import { OutletsModule } from './outlets/outlets.module.js';
import { AuditsModule } from './audits/audits.module.js';
import { ObservationsModule } from './observations/observations.module.js';
import { ActionsModule } from './actions/actions.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    OutletsModule,
    AuditsModule,
    ObservationsModule,
    ActionsModule,
    DashboardModule,
  ],
  providers: [
    // Every route requires a valid JWT — no exceptions
    { provide: APP_GUARD, useClass: AuthGuard },
    // Every route checks @RequirePermission() if present
    { provide: APP_GUARD, useClass: RbacGuard },
  ],
})
export class AppModule {}