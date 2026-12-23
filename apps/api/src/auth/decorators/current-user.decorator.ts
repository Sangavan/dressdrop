import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthRequest } from '../guards/jwt-auth.guard.js';
import type { JwtPayload } from '../jwt-payload.js';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtPayload => {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    return request.user as JwtPayload;
  },
);
