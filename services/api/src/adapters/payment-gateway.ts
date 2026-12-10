/**
 * Payment gateway adapter (A5). Every call is idempotent on `key`.
 * The mock is used when PAYMENT_GATEWAY_URL is empty (dev/test).
 * TODO(D3): real MoMo/card provider once the course confirms a sandbox.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

export type GatewayStatus = 'APPROVED' | 'DECLINED' | 'PENDING' | 'FAILED';

export interface AuthoriseRequest {
  key: string; // idempotency key (transactionId or topUpId)
  amountPesewas: number;
  method: 'CARD' | 'MOMO';
  msisdn?: string;
  cardToken?: string;
}

export interface PaymentGateway {
  authorise(req: AuthoriseRequest): Promise<{ status: GatewayStatus; gatewayRef: string }>;
  status(key: string): Promise<{ status: GatewayStatus; gatewayRef: string } | null>;
}

export class MockGateway implements PaymentGateway {
  private seen = new Map<string, { status: GatewayStatus; gatewayRef: string }>();
  async authorise(req: AuthoriseRequest) {
    const prior = this.seen.get(req.key);
    if (prior) return prior; // idempotent
    const status: GatewayStatus = req.amountPesewas > 200000 ? 'DECLINED' : 'APPROVED';
    const res = { status, gatewayRef: `MOCK-${req.key.slice(0, 8)}` };
    this.seen.set(req.key, res);
    return res;
  }
  async status(key: string) {
    return this.seen.get(key) ?? null;
  }
}

/** Verify an HMAC-SHA256 webhook signature: header `t=<unix>,s=<hex>`; window 5 min. */
export function verifyWebhook(rawBody: string, header: string | undefined, secret: string, now = Date.now()): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((kv) => kv.split('=') as [string, string]));
  const t = Number(parts.t);
  if (!parts.s || !Number.isFinite(t) || Math.abs(now / 1000 - t) > 300) return false;
  const expected = createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(parts.s, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
