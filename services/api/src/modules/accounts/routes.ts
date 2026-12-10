/** Driver registration (UC-01) and inline tag check (HE-13). */
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { requirePermission } from '../../auth/guard.ts';
import { prisma } from '../../lib/db.ts';
import { Conflict } from '../../lib/errors.ts';

const Register = z.object({
  fullName: z.string().min(2).max(80),
  phone: z.string().regex(/^\+233\d{9}$/, 'Use the format +233 24 123 4567'),
  email: z.string().email().optional(),
  plate: z.string().min(2).max(16),
  vehicleClass: z.enum(['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'CLASS_5']),
  tagNumber: z.string().regex(/^\d{12}$/, 'The tag number has 12 digits.')
}).strict();

export async function accountRoutes(app: FastifyInstance) {
  app.get<{ Params: { tagNumber: string } }>('/tags/:tagNumber/availability', { preHandler: requirePermission('self:read') }, async (req) => {
    const tag = await prisma.rfidTag.findUnique({ where: { tagNumber: req.params.tagNumber } });
    return tag
      ? { available: false, message: 'This tag is already linked to another account. Check the number or call support.' }
      : { available: true };
  });

  // Public, but only after phone OTP verification (TODO(D3): OTP verification token check).
  app.post('/drivers/register', async (req, reply) => {
    const b = Register.parse(req.body);
    const clash = await prisma.rfidTag.findUnique({ where: { tagNumber: b.tagNumber } });
    if (clash) throw Conflict('This tag is already linked to another account. Check the number or call support.'); // UC-01 alt 1a
    const driver = await prisma.driver.create({
      data: {
        fullName: b.fullName, phone: b.phone, email: b.email ?? null,
        prefs: { create: {} },
        account: { create: { vehicles: { create: { plateNumber: b.plate, vehicleClass: b.vehicleClass, tags: { create: { tagNumber: b.tagNumber } } } } } }
      }
    });
    return reply.status(201).send({ driverId: driver.id });
  });
}
