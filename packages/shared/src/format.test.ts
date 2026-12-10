import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, formatLocalPhone, formatTime, maskPhone } from './format.ts';

describe('format', () => {
  it('shows Accra time as "14 Nov 2026, 07:42"', () => {
    expect(formatDateTime('2026-11-14T07:42:10Z')).toBe('14 Nov 2026, 07:42');
    expect(formatDate('2026-11-14T23:59:00Z')).toBe('14 Nov 2026');
    expect(formatTime('2026-11-14T10:42:10Z', { seconds: true })).toBe('10:42:10');
  });
  it('masks Ghana phone numbers', () => {
    expect(maskPhone('0241234521')).toBe('+233 24 ••• 4521');
    expect(maskPhone('+233 24 123 4521')).toBe('+233 24 ••• 4521');
    expect(maskPhone('123')).toBe('•••');
  });
  it('groups a local number while typing', () => {
    expect(formatLocalPhone('0241234521')).toBe('24 123 4521');
    expect(formatLocalPhone('241')).toBe('24 1');
  });
});
