import { Prisma, PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
export type Tx = Prisma.TransactionClient;

/** Pesewas (int) ⇄ Decimal(12,2). The only place money crosses that boundary. */
export const toDecimal = (pesewas: number) => new Prisma.Decimal(pesewas).div(100);
export const fromDecimal = (d: Prisma.Decimal) => d.mul(100).toNumber();

/** Human-readable sequential numbers, e.g. RC-2026-118204 / EX-2026-00931. */
export function docNumber(prefix: 'RC' | 'EX' | 'TU', seq: number, year = new Date().getUTCFullYear()) {
  return `${prefix}-${year}-${String(seq).padStart(prefix === 'EX' ? 5 : 6, '0')}`;
}
