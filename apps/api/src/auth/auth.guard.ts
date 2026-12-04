import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { createClient } from '@supabase/supabase-js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { User } from '../../generated/prisma/client.js';

type AuthenticatedRequest = Request & { user?: User };

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly supabase: ReturnType<typeof createClient>;

  constructor(private readonly prisma: PrismaService) {
    const rawUrl = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;
    const url = rawUrl?.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');

    if (!url || !anonKey) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required to verify access tokens');
    }

    try {
      new URL(url);
    } catch {
      throw new Error('SUPABASE_URL is invalid');
    }

    this.supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const match = /^Bearer\s+(.+)$/i.exec(request.headers.authorization ?? '');
    if (!match) throw new UnauthorizedException('A bearer access token is required');

    let result: Awaited<ReturnType<typeof this.supabase.auth.getUser>>;
    try {
      result = await this.supabase.auth.getUser(match[1]);
    } catch {
      throw new ServiceUnavailableException('Unable to verify the Supabase session');
    }

    if (result.error) {
      if (result.error.status && result.error.status >= 500) {
        throw new ServiceUnavailableException('Unable to verify the Supabase session');
      }
      throw new UnauthorizedException('Supabase access token is invalid or expired');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: result.data.user.id },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User profile not found or inactive');
    }

    request.user = user;
    return true;
  }
}