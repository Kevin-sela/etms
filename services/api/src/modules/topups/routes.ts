/** Driver top-up (UC-02). Credit only after the gateway confirms; idempotent on the client key. */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requirePermission } from '../../auth/guard.ts';
import { prisma, toDecimal } from '../../lib/db.ts';
import { audit } from '../../lib/audit.ts';
import { MockGateway, type PaymentGateway } from '../../adapters/payment-gateway.ts';
import { Conflict, Invalid, NotFound } from '../../lib/errors.ts';

const TopUp = z
  .object({
    amountPesewas: z.number().int().min(500, 'Enter GH₵ 5.00 to GH₵ 2,000.00').max(200000, 'Enter GH₵ 5.00 to GH₵ 2,000.00'),
    method: z.enum(['MOMO', 'CARD'])
  })
  .strict();

export async function topUpRoutes(app: FastifyInstance, opts: { gateway?: PaymentGateway } = {}) {
  const gateway = opts.gateway ?? new MockGateway();

  app.post('/me/topups', { preHandler: requirePermission('self:topup') }, async (req, reply) => {
    const body = TopUp.parse(req.body);
    const key = String(req.headers['idempotency-key'] ?? '');
    if (key.length < 8) throw Invalid('Missing Idempotency-Key header.');
    const account = await prisma.account.findUnique({ where: { driverId: req.principal!.sub } });
    if (!account) throw NotFound('Account');

    const replay = async () => {
      const prior = await prisma.topUp.findUnique({ where: { idempotencyKey: key } });
      if (!prior) return null;
      if (prior.accountId !== account.id || !prior.amount.equals(toDecimal(body.amountPesewas)) || prior.method !== body.method) {
        throw Conflict('This Idempotency-Key was already used for a different top-up.');
      }
      return { id: prior.id, status: prior.status, replay: true };
    };
    const prior = await replay();
    if (prior) return prior;

    let topUp;
    try {
      topUp = await prisma.topUp.create({ data: { accountId: account.id, amount: toDecimal(body.amountPesewas), method: body.method, idempotencyKey: key } });
    } catch (error) {
      // A concurrent retry can win between the lookup and insert. Resolve it by
      // the same key and compare its immutable request fields before replaying.
      const concurrentReplay = await replay();
      if (concurrentReplay) return concurrentReplay;
      throw error;
    }
    const res = await gateway.authorise({ key, amountPesewas: body.amountPesewas, method: body.method });
    if (res.status === 'APPROVED') {
      await prisma.$transaction(async (tx) => {
        await tx.topUp.update({ where: { id: topUp.id }, data: { status: 'SUCCEEDED', gatewayRef: res.gatewayRef, completedAt: new Date() } });
        await tx.account.update({ where: { id: account.id }, data: { balance: { increment: toDecimal(body.amountPesewas) } } });
        await audit(tx, {
          actorType: 'driver',
          actorId: req.principal!.sub,
          action: 'topup.succeeded',
          entityType: 'top_up',
          entityId: topUp.id,
          data: { amountPesewas: body.amountPesewas, method: body.method }
        });
      });
      return reply.status(201).send({ id: topUp.id, status: 'SUCCEEDED' });
    }
    if (res.status === 'DECLINED' || res.status === 'FAILED') {
      await prisma.topUp.update({ where: { id: topUp.id }, data: { status: 'FAILED', gatewayRef: res.gatewayRef } });
      return reply.status(402).send({ error: { code: 'TOPUP_DECLINED', message: 'Your payment was declined. Your balance has not changed.' } });
    }
    return reply.status(202).send({ id: topUp.id, status: 'PENDING' }); // webhook settles it later
  });

  app.get('/me/account', { preHandler: requirePermission('self:read') }, async (req) => {
    const acc = await prisma.account.findUnique({ where: { driverId: req.principal!.sub }, include: { vehicles: { include: { tags: true } } } });
    if (!acc) throw NotFound('Account');
    return {
      balancePesewas: acc.balance.mul(100).toNumber(),
      status: acc.status,
      vehicles: acc.vehicles.map((v) => ({ plate: v.plateNumber, vehicleClass: v.vehicleClass, tags: v.tags.map((t) => t.tagNumber) }))
    };
  });
}
