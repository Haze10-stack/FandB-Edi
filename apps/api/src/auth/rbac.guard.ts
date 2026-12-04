import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { hasPermission, Permission, Role } from '../common/rbac/permissions.js';

export const PERMISSION_KEY = 'permission';

export const RequirePermission = (permission: Permission) =>
  Reflect.metadata(PERMISSION_KEY, permission);

@Injectable()
export class RbacGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permission = this.reflector.get<Permission>(
      PERMISSION_KEY,
      context.getHandler(),
    );

    if (!permission) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) throw new ForbiddenException('Not authenticated');

    if (!hasPermission(user.role as Role, permission)) {
      throw new ForbiddenException(
        `Role ${user.role} cannot perform ${permission}`,
      );
    }

    return true;
  }
}