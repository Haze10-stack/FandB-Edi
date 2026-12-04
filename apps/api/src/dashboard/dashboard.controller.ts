import { Controller, Get } from '@nestjs/common';
import { GetUser } from '../auth/get-user.decorator.js';
import { DashboardService } from './dashboard.service.js';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  get(@GetUser() acting: any) { return this.dashboard.get(acting); }
}
