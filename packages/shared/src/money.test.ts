import { describe, expect, it } from 'vitest';
import { changeDue, formatMoney, pesewas, toPesewas } from './money.ts';

describe('money', () => {
  it('parses cedi strings without float error', () => {
    expect(toPesewas('6')).toBe(600);
    expect(toPesewas('28.4')).toBe(2840);
    expect(toPesewas('GH₵ 1,234.05')).toBe(123405);
    expect(toPesewas('0.10')).toBe(10);
  });
  it('rejects junk', () => {
    expect(() => toPesewas('6.005')).toThrow();
    expect(() => toPesewas('abc')).toThrow();
  });
  it('formats as GH₵ 0.00', () => {
    expect(formatMoney(600)).toBe('GH₵ 6.00');
    expect(formatMoney(25143200)).toBe('GH₵ 251,432.00');
    expect(formatMoney(-500)).toBe('– GH₵ 5.00');
    expect(formatMoney(5000, { sign: true })).toBe('+ GH₵ 50.00');
  });
  it('computes change, never negative', () => {
    expect(changeDue(pesewas(1000), pesewas(600))).toBe(400);
    expect(changeDue(pesewas(500), pesewas(600))).toBe(0);
  });
});
