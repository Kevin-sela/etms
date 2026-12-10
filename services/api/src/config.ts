import { z } from 'zod';

const Env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(4000),
  DATABASE_URL: z.string().url(),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_ISSUER: z.string().default('etms-api'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().default(900),
  PAYMENT_GATEWAY_URL: z.string().optional().default(''),
  PAYMENT_GATEWAY_KEY: z.string().optional().default(''),
  PAYMENT_WEBHOOK_SECRET: z.string().default('change-me'),
  LOW_BALANCE_THRESHOLD_PESEWAS: z.coerce.number().int().default(5000),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:5174')
});

export type Config = z.infer<typeof Env>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = Env.safeParse(env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid configuration — ${issues}. See .env.example.`);
  }
  return parsed.data;
}
