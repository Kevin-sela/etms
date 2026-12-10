/** Role → permission matrix. Source of truth: docs/ACCESS.md §2. */
import { Forbidden } from '../lib/errors.ts';

export type Permission =
  | 'self:read' | 'self:topup' | 'self:dispute'
  | 'lane:read' | 'lane:event'
  | 'payment:collect' | 'gate:override'
  | 'exception:read' | 'exception:refer'
  | 'report:read' | 'report:export'
  | 'tariff:read' | 'tariff:write'
  | 'account:manage' | 'staff:manage'
  | 'audit:read';

export type Role = 'DRIVER' | 'ATTENDANT' | 'FINANCE' | 'ADMIN' | 'LANE';

/** Permissions an attendant has only for their assigned lane. */
export const LANE_SCOPED: ReadonlySet<Permission> = new Set(['lane:read', 'payment:collect', 'gate:override', 'exception:read']);

export const MATRIX: Record<Role, ReadonlySet<Permission>> = {
  DRIVER: new Set(['self:read', 'self:topup', 'self:dispute']),
  ATTENDANT: new Set(['lane:read', 'payment:collect', 'gate:override', 'exception:read', 'tariff:read']),
  FINANCE: new Set(['exception:read', 'report:read', 'report:export', 'tariff:read', 'audit:read']),
  ADMIN: new Set([
    'lane:read', 'gate:override', 'exception:read', 'exception:refer', 'report:read', 'report:export',
    'tariff:read', 'tariff:write', 'account:manage', 'staff:manage', 'audit:read'
  ]),
  LANE: new Set(['lane:event', 'tariff:read'])
};

export interface Principal {
  sub: string;
  role: Role;
  /** Assigned lane for attendants; the lane itself for LANE principals. */
  lane?: string;
}

export function can(p: Principal, perm: Permission, laneId?: string): boolean {
  if (!MATRIX[p.role]?.has(perm)) return false;
  if (p.role === 'ATTENDANT' && LANE_SCOPED.has(perm)) return !!laneId && p.lane === laneId;
  if (p.role === 'LANE' && laneId) return p.lane === laneId;
  return true;
}

export function assertCan(p: Principal | undefined, perm: Permission, laneId?: string): asserts p is Principal {
  if (!p || !can(p, perm, laneId)) throw Forbidden();
}
