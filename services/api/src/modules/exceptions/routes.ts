/** Exceptions & violations (UC-12, UC-13; referral to A8). */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { EXCEPTION_MESSAGES } from '@etms/shared';
import { requirePermission } from '../../auth/guard.ts';
import { prisma } from '../../lib/db.ts';
import { audit } from '../../lib/audit.ts';
import { Conflict, NotFound } from '../../lib/errors.ts';

const Query = z.object({ status: z.enum(['OPEN', 'NOTICE_SENT', 'REFERRED', 'RESOLVED']).optional() });

export async function exceptionRoutes(app: FastifyInstance) {
  app.get('/exceptions', { preHandler: requirePermission('exception:read') }, async (req) => {
    const { status } = Query.parse(req.query);
    const rows = await prisma.exception.findMany({
      where: status ? { status } : {}, orderBy: { createdAt: 'desc' }, take: 100,
      include: { transaction: { include: { vehicle: true } } }
    });
    return rows.map((e) => ({ id: e.id, caseNumber: e.caseNumber, status: e.status, type: e.type, reason: EXCEPTION_MESSAGES[e.type],
      plate: e.transaction?.vehicle?.plateNumber ?? null, createdAt: e.createdAt, graceUntil: e.graceUntil }));
  });

  app.post<{ Params: { id: string } }>('/exceptions/:id/refer', { preHandler: requirePermission('exception:refer') }, async (req) => {
    const ex = await prisma.exception.findUnique({ where: { id: req.params.id } });
    if (!ex) throw NotFound('Case');
    if (ex.status === 'RESOLVED') throw Conflict('This case is already resolved.');
    return prisma.$transaction(async (tx) => {
      await tx.exception.update({ where: { id: ex.id }, data: { status: 'REFERRED', referredAt: new Date() } });
      await audit(tx, { actorType: 'staff', actorId: req.principal!.sub, action: 'exception.referred', entityType: 'exception', entityId: ex.id });
      await tx.outbox.create({ data: { topic: 'enforcement.case_file', payload: { exceptionId: ex.id } } });
      return { status: 'REFERRED' };
    });
  });

  // TODO(D3): /exceptions/:id/settle (driver pays now), /record-unpaid, notice sending, escalation job.
}
