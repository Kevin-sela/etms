/** Traffic & revenue report (UC-17, WF-08). */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requirePermission } from '../../auth/guard.ts';
import { prisma } from '../../lib/db.ts';

const Query = z.object({ from: z.string().datetime(), to: z.string().datetime(), groupBy: z.enum(['day', 'week']).default('day') });

export async function reportRoutes(app: FastifyInstance) {
  app.get('/reports/traffic-revenue', { preHandler: requirePermission('report:read') }, async (req) => {
    const q = Query.parse(req.query);
    const unit = q.groupBy === 'week' ? 'week' : 'day';
    const byPeriod = await prisma.$queryRaw<{ period: Date; vehicles: bigint; revenue: string }[]>`
      SELECT date_trunc(${unit}, occurred_at AT TIME ZONE 'Africa/Accra') AS period,
             count(*) AS vehicles, coalesce(sum(amount) FILTER (WHERE status = 'COMPLETED'), 0)::text AS revenue
      FROM transactions WHERE occurred_at >= ${new Date(q.from)} AND occurred_at < ${new Date(q.to)}
      GROUP BY 1 ORDER BY 1`;
    const byClass = await prisma.$queryRaw<{ vehicle_class: string; vehicles: bigint; revenue: string }[]>`
      SELECT v.vehicle_class, count(*) AS vehicles, coalesce(sum(t.amount), 0)::text AS revenue
      FROM transactions t JOIN vehicles v ON v.id = t.vehicle_id
      WHERE t.status = 'COMPLETED' AND t.occurred_at >= ${new Date(q.from)} AND t.occurred_at < ${new Date(q.to)}
      GROUP BY 1 ORDER BY 1`;
    // Revenue returned as decimal strings; clients format with formatMoney after toPesewas.
    return {
      byPeriod: byPeriod.map((r) => ({ period: r.period, vehicles: Number(r.vehicles), revenue: r.revenue })),
      byClass: byClass.map((r) => ({ vehicleClass: r.vehicle_class, vehicles: Number(r.vehicles), revenue: r.revenue }))
    };
  });
  // TODO(D3): CSV / PDF export (report:export), exceptions %, RFID share.
}
