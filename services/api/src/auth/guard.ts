import type { FastifyRequest } from 'fastify';
import { AppError } from '../lib/errors.ts';
import { assertCan, type Permission, type Principal } from './rbac.ts';

declare module 'fastify' {
  interface FastifyRequest {
    principal?: Principal;
  }
}

/** preHandler: authenticate (JWT) and check a permission, scoped to :laneId when present. */
export const requirePermission = (perm: Permission) => async (req: FastifyRequest) => {
  try {
    req.principal = await req.jwtVerify<Principal>();
  } catch {
    throw new AppError(401, 'UNAUTHENTICATED', 'Please sign in again.');
  }
  const laneId = (req.params as { laneId?: string } | undefined)?.laneId ?? (req.body as { laneId?: string } | undefined)?.laneId;
  assertCan(req.principal, perm, laneId);
};
