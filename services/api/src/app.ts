import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { ZodError } from 'zod';
import type { Config } from './config.ts';
import { AppError } from './lib/errors.ts';
export { requirePermission } from './auth/guard.ts';
import { laneRoutes } from './modules/lanes/routes.ts';
import { tariffRoutes } from './modules/tariffs/routes.ts';
import { exceptionRoutes } from './modules/exceptions/routes.ts';
import { topUpRoutes } from './modules/topups/routes.ts';
import { reportRoutes } from './modules/reports/routes.ts';
import { accountRoutes } from './modules/accounts/routes.ts';

export async function buildApp(config: Config) {
  const app = Fastify({
    logger: {
      level: config.NODE_ENV === 'test' ? 'silent' : 'info',
      redact: ['req.headers.authorization', 'req.body.pin', 'req.body.password', 'req.body.otp', 'req.body.msisdn']
    }
  });

  await app.register(cors, { origin: config.CORS_ORIGINS.split(',') });
  await app.register(jwt, { secret: config.JWT_SECRET, sign: { iss: config.JWT_ISSUER, expiresIn: config.ACCESS_TOKEN_TTL_SECONDS } });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof AppError) return reply.status(err.status).send({ error: { code: err.code, message: err.message } });
    if (err instanceof ZodError) {
      const message = err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join('; ');
      return reply.status(400).send({ error: { code: 'INVALID_INPUT', message } });
    }
    app.log.error(err);
    return reply.status(500).send({ error: { code: 'INTERNAL', message: 'Something went wrong. Please try again.' } });
  });

  app.get('/health', async () => ({ ok: true }));

  await app.register(
    async (api) => {
      await api.register(laneRoutes);
      await api.register(tariffRoutes);
      await api.register(exceptionRoutes);
      await api.register(topUpRoutes);
      await api.register(reportRoutes);
      await api.register(accountRoutes);
    },
    { prefix: '/api/v1' }
  );

  return app;
}
