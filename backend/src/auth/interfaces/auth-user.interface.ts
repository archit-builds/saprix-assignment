import { Role } from '@prisma/client';
import { Request } from 'express';

/** Claims stored in the access token. */
export interface JwtPayload {
  sub: string;
  hospitalId: string;
  role: Role;
}

/**
 * The authenticated admin attached to each request by the JWT guard.
 * `hospitalId` here is the only source of tenant scoping in the API.
 */
export interface AuthUser {
  userId: string;
  hospitalId: string;
  role: Role;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
