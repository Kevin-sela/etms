/** Lanes: lane events (UC-03), status (UC-16), manual payment (UC-04), void, gate override (UC-14). */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { changeDue, pesewas } from '@etms/shared';
import { requirePermission } from '../../auth/guard.ts';
import { assertCan } from '../../auth/rbac.ts';
import { prisma, toDecimal, docNumber } from '../../lib/db.ts';
import { audit } from '../../lib/audit.ts';
import { Conflict, Invalid, NotFound } from '../../lib/errors.ts';
import { processLaneEvent } from '../toll/engine.ts';
import { prismaTollRepo } from '../toll/prisma-repo.ts';

const LaneEvent = z
  .object({
    eventKey: z.string().min(8),
    laneId: z.string(),
    occurredAt: z.string().datetime(),
    tagNumber: z.string().max(20).optional(),
    plate: z.string().max(16).optional(),
    plateConfidence: z.number().min(0).max(1).optional(),
    imageRef: z.string().optional()
  })
  .strict();

const ManualPayment = z
  .object({
    plate: z.string().min(2).max(16),
    vehicleClass: z.enum(['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'CLASS_5']),
    method: z.enum(['CASH', 'CARD', 'MOMO']),
    receivedPesewas: z.number().int().nonnegative(),
    idempotencyKey: z.string().min(8)
  })
  .strict();

const GateOverride = z
  .object({
    action: z.enum(['OPEN', 'CLOSE']),
    reason: z.enum(['BARRIER_JAMMED', 'SENSOR_FAULT', 'EMERGENCY_VEHICLE', 'POWER_OR_NETWORK_LOSS']),
    laneClearConfirmed: z.literal(true, { errorMap: () => ({ message: 'Confirm the lane is clear of people and vehicles.' }) }),
    holdMs: z.number().int().min(2000, 'Hold the button for 2 seconds to confirm.')
  })
  .strict();

export async function laneRoutes(app: FastifyInstance) {
  app.post('/lane-events', { preHandler: requirePermission('lane:event') }, async (req) => {
    const body = LaneEvent.parse(req.body);
    return processLaneEvent({ repo: prismaTollRepo }, body);
  });

  app.get<{ Params: { laneId: string } }>('/lanes/:laneId/status', { preHandler: requirePermission('lane:read') }, async (req) => {
    const lane = await prisma.lane.findUnique({ where: { id: req.params.laneId }, include: { gate: true, alerts: { where: { acknowledgedAt: null } } } });
    if (!lane) throw NotFound('Lane');
    return { laneId: lane.id, number: lane.number, type: lane.laneType, status: lane.status, gate: lane.gate?.state ?? 'FAULT', alerts: lane.alerts };
  });

  app.get<{ Params: { plazaId: string } }>('/plazas/:plazaId/lanes', { preHandler: requirePermission('lane:read') }, async (req) => {
    const lanes = await prisma.lane.findMany({
      where: { plazaId: req.params.plazaId },
      orderBy: { number: 'asc' },
      include: { gate: true, alerts: { where: { acknowledgedAt: null }, orderBy: { raisedAt: 'desc' } } }
    });
    return lanes.map((lane) => ({
      id: lane.id,
      number: lane.number,
      type: lane.laneType,
      status: lane.status,
      gate: lane.gate?.state ?? 'FAULT',
      alerts: lane.alerts
    }));
  });

  app.get<{ Params: { laneId: string } }>('/lanes/:laneId', { preHandler: requirePermission('lane:read') }, async (req) => {
    const lane = await prisma.lane.findUnique({
      where: { id: req.params.laneId },
      include: {
        gate: true,
        alerts: { orderBy: { raisedAt: 'desc' }, take: 20 },
        transactions: {
          orderBy: { occurredAt: 'desc' },
          take: 50,
          include: { vehicle: true, payment: true, receipt: true }
        }
      }
    });
    if (!lane) throw NotFound('Lane');
    return {
      id: lane.id,
      number: lane.number,
      type: lane.laneType,
      status: lane.status,
      gate: lane.gate?.state ?? 'FAULT',
      alerts: lane.alerts,
      transactions: lane.transactions.map((transaction) => ({
        id: transaction.id,
        occurredAt: transaction.occurredAt,
        status: transaction.status,
        channel: transaction.channel,
        amountPesewas: pesewas(transaction.amount.mul(100).toNumber()),
        plate: transaction.vehicle?.plateNumber ?? null,
        paymentMethod: transaction.payment?.method ?? null,
        receiptNumber: transaction.receipt?.number ?? null
      }))
    };
  });

  app.post<{ Params: { id: string } }>('/alerts/:id/ack', { preHandler: requirePermission('lane:read') }, async (req) => {
    const alert = await prisma.alert.findUnique({ where: { id: req.params.id } });
    if (!alert) throw NotFound('Alert');
    assertCan(req.principal, 'lane:read', alert.laneId);
    if (alert.acknowledgedAt) return { acknowledged: true, replay: true };
    await prisma.alert.update({
      where: { id: alert.id },
      data: { acknowledgedAt: new Date(), acknowledgedBy: req.principal!.sub }
    });
    return { acknowledged: true };
  });

  app.post<{ Params: { laneId: string } }>('/lanes/:laneId/manual-payments', { preHandler: requirePermission('payment:collect') }, async (req) => {
    const body = ManualPayment.parse(req.body);
    const { laneId } = req.params;
    const rate = await prisma.tollRate.findFirst({
      where: { vehicleClass: body.vehicleClass, effectiveFrom: { lte: new Date() } },
      orderBy: { effectiveFrom: 'desc' }
    });
    if (!rate) throw Invalid('No tariff is set for this vehicle class.');
    const due = pesewas(rate.amount.mul(100).toNumber());
    if (body.method === 'CASH' && body.receivedPesewas < due) throw Invalid('Amount received is less than the toll due.');

    const existing = await prisma.payment.findUnique({
      where: { idempotencyKey: body.idempotencyKey },
      include: { transaction: { include: { receipt: true } } }
    });
    if (existing) return { transactionId: existing.transactionId, receiptNumber: existing.transaction.receipt?.number, replay: true };

    return prisma.$transaction(async (tx) => {
      const vehicle = await tx.vehicle.upsert({
        where: { plateNumber: body.plate },
        update: {},
        create: { plateNumber: body.plate, vehicleClass: body.vehicleClass }
      });
      const txn = await tx.transaction.create({
        data: {
          vehicleId: vehicle.id,
          laneId,
          rateId: rate.id,
          attendantId: req.principal!.sub,
          amount: rate.amount,
          status: 'COMPLETED',
          channel: 'ASSISTED',
          occurredAt: new Date()
        }
      });
      // TODO(D3): CARD/MOMO go through the gateway adapter before COMPLETED.
      await tx.payment.create({
        data: { transactionId: txn.id, method: body.method, status: 'APPROVED', amount: rate.amount, idempotencyKey: body.idempotencyKey }
      });
      const receipt = await tx.receipt.create({ data: { transactionId: txn.id, number: docNumber('RC', (await tx.receipt.count()) + 1) } });
      await audit(tx, {
        actorType: 'staff',
        actorId: req.principal!.sub,
        action: 'payment.manual',
        entityType: 'transaction',
        entityId: txn.id,
        data: { laneId, plate: body.plate, method: body.method, duePesewas: due }
      });
      // TODO(D3): send OPEN to lane controller after commit (outbox).
      return { transactionId: txn.id, receiptNumber: receipt.number, changePesewas: changeDue(pesewas(body.receivedPesewas), due), gate: 'OPENING' };
    });
  });

  app.post<{ Params: { laneId: string; id: string } }>(
    '/lanes/:laneId/transactions/:id/void',
    { preHandler: requirePermission('payment:collect') },
    async (req) => {
      const txn = await prisma.transaction.findUnique({ where: { id: req.params.id } });
      if (!txn || txn.laneId !== req.params.laneId) throw NotFound('Transaction');
      if (txn.status !== 'PENDING') throw Conflict('Only a sale that has not been confirmed can be voided.');
      return prisma.$transaction(async (tx) => {
        await tx.transaction.update({ where: { id: txn.id }, data: { status: 'VOIDED' } });
        await audit(tx, { actorType: 'staff', actorId: req.principal!.sub, action: 'transaction.voided', entityType: 'transaction', entityId: txn.id });
        return { voided: true };
      });
    }
  );

  app.post<{ Params: { laneId: string } }>('/lanes/:laneId/gate-overrides', { preHandler: requirePermission('gate:override') }, async (req) => {
    const body = GateOverride.parse(req.body);
    const gate = await prisma.gate.findUnique({ where: { laneId: req.params.laneId } });
    if (!gate) throw NotFound('Gate');
    return prisma.$transaction(async (tx) => {
      const state = body.action === 'OPEN' ? 'OPEN' : 'MANUAL';
      await tx.gate.update({ where: { id: gate.id }, data: { state, lastChangeAt: new Date() } });
      await audit(tx, {
        actorType: 'staff',
        actorId: req.principal!.sub,
        action: 'gate.override',
        entityType: 'gate',
        entityId: gate.id,
        data: { laneId: req.params.laneId, action: body.action, reason: body.reason, holdMs: body.holdMs }
      });
      // TODO(D3): command lane controller; CLOSE still requires its own clearance check (NFR-07).
      return { gate: state, audited: true };
    });
  });

  void toDecimal;
}
