/** Tariffs (UC-08, UC-18). Changes are scheduled, > 0, audited, pushed to lanes ≤ 5 min (NFR-08). */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requirePermission } from '../../auth/guard.ts';
import { prisma, toDecimal, fromDecimal } from '../../lib/db.ts';
import { audit } from '../../lib/audit.ts';
import { Invalid } from '../../lib/errors.ts';

const NewRate = z.object({
  vehicleClass: z.enum(['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'CLASS_5']),
  amountPesewas: z.number().int().positive('Enter a rate more than GH₵ 0.00.'),
  effectiveFrom: z.string().datetime()
}).strict();

export async function tariffRoutes(app: FastifyInstance) {
  app.get('/tariffs', { preHandler: requirePermission('tariff:read') }, async () => {
    const rows = await prisma.tollRate.findMany({ orderBy: [{ vehicleClass: 'asc' }, { effectiveFrom: 'desc' }] });
    const now = new Date();
    return rows.map((r) => ({ id: r.id, vehicleClass: r.vehicleClass, amountPesewas: fromDecimal(r.amount),
      effectiveFrom: r.effectiveFrom, scheduled: r.effectiveFrom > now }));
  });

  app.post('/tariffs', { preHandler: requirePermission('tariff:write') }, async (req, reply) => {
    const body = NewRate.parse(req.body);
    const effectiveFrom = new Date(body.effectiveFrom);
    if (effectiveFrom.getTime() < Date.now() + 5 * 60_000) throw Invalid('Schedule the change at least 5 minutes ahead so every lane receives it in time.');
    const created = await prisma.$transaction(async (tx) => {
      const rate = await tx.tollRate.create({ data: { vehicleClass: body.vehicleClass, amount: toDecimal(body.amountPesewas), effectiveFrom, createdById: req.principal!.sub } });
      await audit(tx, { actorType: 'staff', actorId: req.principal!.sub, action: 'tariff.scheduled', entityType: 'toll_rate', entityId: rate.id,
        data: { vehicleClass: body.vehicleClass, amountPesewas: body.amountPesewas, effectiveFrom: body.effectiveFrom } });
      await tx.outbox.create({ data: { topic: 'tariff.push', payload: { rateId: rate.id } } });
      return rate;
    });
    return reply.status(201).send({ id: created.id, scheduled: true });
  });
}
