import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import {
  AuthenticatedRequest,
  JwtPayload,
} from '../interfaces/auth-user.interface';

/**
 * Global guard: every route requires a valid Bearer token unless marked @Public().
 * The verified token's hospitalId is attached to the request as `request.user`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearerToken(request);
    if (!token) throw new UnauthorizedException('Missing access token');

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    if (!this.isValidPayload(payload)) {
      throw new UnauthorizedException('Invalid access token');
    }

    request.user = {
      userId: payload.sub,
      hospitalId: payload.hospitalId,
      role: payload.role,
    };
    return true;
  }

  private extractBearerToken(
    request: AuthenticatedRequest,
  ): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' && token ? token : undefined;
  }

  private isValidPayload(payload: Partial<JwtPayload>): payload is JwtPayload {
    return (
      typeof payload.sub === 'string' &&
      typeof payload.hospitalId === 'string' &&
      Object.values(Role).includes(payload.role as Role)
    );
  }
}
