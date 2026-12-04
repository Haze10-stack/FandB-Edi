import { Controller, Get, Post } from '@nestjs/common';
import { GetUser } from './get-user.decorator.js';

@Controller('auth')
export class AuthController {
  @Get('me')
  me(@GetUser() user: any) {
    return user;
  }

  @Post('logout')
  logout() {
    return { success: true };
  }
}
