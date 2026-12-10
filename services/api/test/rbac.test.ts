import { describe, expect, it } from 'vitest';
import { can } from '../src/auth/rbac.ts';

describe('RBAC (docs/ACCESS.md)', () => {
  const kwabena = { sub: 's1', role: 'ATTENDANT' as const, lane: 'lane-4' };
  const esi = { sub: 's2', role: 'ADMIN' as const };
  const nana = { sub: 's3', role: 'FINANCE' as const };
  const ama = { sub: 'd1', role: 'DRIVER' as const };

  it('attendant can collect and override only on their own lane', () => {
    expect(can(kwabena, 'payment:collect', 'lane-4')).toBe(true);
    expect(can(kwabena, 'payment:collect', 'lane-6')).toBe(false);
    expect(can(kwabena, 'gate:override', 'lane-6')).toBe(false);
  });
  it('only admin writes tariffs', () => {
    expect(can(esi, 'tariff:write')).toBe(true);
    expect(can(nana, 'tariff:write')).toBe(false);
    expect(can(kwabena, 'tariff:write')).toBe(false);
  });
  it('finance reads reports and audit, cannot manage staff', () => {
    expect(can(nana, 'report:export')).toBe(true);
    expect(can(nana, 'audit:read')).toBe(true);
    expect(can(nana, 'staff:manage')).toBe(false);
  });
  it('drivers only have self permissions', () => {
    expect(can(ama, 'self:topup')).toBe(true);
    expect(can(ama, 'lane:read')).toBe(false);
  });
  it('admins cannot take cash at a kiosk', () => {
    expect(can(esi, 'payment:collect', 'lane-4')).toBe(false);
  });
});
