/** Prisma implementation of TollRepo. One DB transaction per money change. */
import type { LaneDecision, VehicleClass } from '@etms/shared';
import { prisma, toDecimal, fromDecimal, docNumber } from '../../lib/db.ts';
import { audit } from '../../lib/audit.ts';
import type { TollRepo, VehicleRecord } from './engine.ts';

const toRecord = (v: { id: string; plateNumber: string; vehicleClass: string; accountId: string | null }): VehicleRecord => ({
  id: v.id, plate: v.plateNumber, vehicleClass: v.vehicleClass as VehicleClass, accountId: v.accountId
});

// Decisions are cached in the outbox-free way: keyed by lane event. TODO(D3): move to a decisions table or Redis.
const decisions = new Map<string, LaneDecision>();

export const prismaTollRepo: TollRepo = {
  async findDecision(eventKey) {
    return decisions.get(eventKey) ?? null;
  },
  async findVehicleByTag(tagNumber) {
    const tag = await prisma.rfidTag.findFirst({ where: { tagNumber, status: 'ACTIVE' }, include: { vehicle: true } });
    return tag ? toRecord(tag.vehicle) : null;
  },
  async findVehicleByPlate(plate) {
    const v = await prisma.vehicle.findUnique({ where: { plateNumber: plate } });
    return v ? toRecord(v) : null;
  },
  async rateFor(vehicleClass, at) {
    const r = await prisma.tollRate.findFirst({
      where: { vehicleClass, effectiveFrom: { lte: at } }, orderBy: { effectiveFrom: 'desc' }
    });
    return r ? { id: r.id, pesewas: fromDecimal(r.amount) } : null;
  },
  async laneDefaultRate() {
    const r = await prisma.tollRate.findFirst({ where: { vehicleClass: 'CLASS_1' }, orderBy: { effectiveFrom: 'desc' } });
    if (!r) throw new Error('No tariffs configured');
    return { id: r.id, pesewas: fromDecimal(r.amount) };
  },
  async debitAndComplete({ event, vehicle, rateId, pesewas }) {
    return prisma.$transaction(async (tx) => {
      const [acc] = await tx.$queryRaw<{ balance: string }[]>`SELECT balance FROM accounts WHERE id = ${vehicle.accountId}::uuid FOR UPDATE`;
      if (!acc || Math.round(Number(acc.balance) * 100) < pesewas) return null; // money-lint:ignore DB decimal → pesewas compare
      const amount = toDecimal(pesewas);
      const updated = await tx.account.update({ where: { id: vehicle.accountId! }, data: { balance: { decrement: amount } } });
      const laneEvent = await tx.laneEvent.create({
        data: { laneId: event.laneId, eventKey: event.eventKey, tagNumber: event.tagNumber ?? null, plate: event.plate ?? null,
          plateConfidence: event.plateConfidence ?? null, imageRef: event.imageRef ?? null, occurredAt: new Date(event.occurredAt) }
      });
      const txn = await tx.transaction.create({
        data: { vehicleId: vehicle.id, laneId: event.laneId, rateId, laneEventId: laneEvent.id, amount, status: 'COMPLETED',
          channel: 'AUTOMATIC', occurredAt: new Date(event.occurredAt) }
      });
      await tx.payment.create({ data: { transactionId: txn.id, method: 'RFID_BALANCE', status: 'APPROVED', amount, idempotencyKey: `lane:${event.eventKey}` } });
      const seq = await tx.receipt.count();
      const receipt = await tx.receipt.create({ data: { transactionId: txn.id, number: docNumber('RC', seq + 1) } });
      await audit(tx, { actorType: 'lane', actorId: event.laneId, action: 'transaction.completed', entityType: 'transaction', entityId: txn.id,
        data: { plate: vehicle.plate, pesewas } });
      return { transactionId: txn.id, receiptNumber: receipt.number, balanceAfter: fromDecimal(updated.balance) };
    });
  },
  async recordException({ event, vehicle, type, rateId, pesewas }) {
    return prisma.$transaction(async (tx) => {
      const laneEvent = await tx.laneEvent.upsert({
        where: { eventKey: event.eventKey }, update: {},
        create: { laneId: event.laneId, eventKey: event.eventKey, tagNumber: event.tagNumber ?? null, plate: event.plate ?? null,
          plateConfidence: event.plateConfidence ?? null, imageRef: event.imageRef ?? null, occurredAt: new Date(event.occurredAt) }
      });
      const txn = await tx.transaction.create({
        data: { vehicleId: vehicle?.id ?? null, laneId: event.laneId, rateId, laneEventId: laneEvent.id, amount: toDecimal(pesewas),
          status: 'EXCEPTION', channel: 'AUTOMATIC', occurredAt: new Date(event.occurredAt) }
      });
      const seq = await tx.exception.count();
      const ex = await tx.exception.create({
        data: { transactionId: txn.id, laneEventId: laneEvent.id, caseNumber: docNumber('EX', seq + 1), type,
          evidenceRef: event.imageRef ?? null, graceUntil: new Date(Date.now() + 7 * 864e5) }
      });
      await audit(tx, { actorType: 'lane', actorId: event.laneId, action: 'exception.raised', entityType: 'exception', entityId: ex.id,
        data: { type, plate: vehicle?.plate ?? event.plate ?? null } });
      return { transactionId: txn.id, caseNumber: ex.caseNumber };
    });
  },
  async saveDecision(eventKey, decision) {
    decisions.set(eventKey, decision);
  }
};
