/**
 * Append-only audit log (NFR-ETMS-06). Always call inside the same DB transaction
 * as the change it records. Never update or delete audit rows.
 */
export type AuditAction =
  | 'transaction.completed'
  | 'transaction.voided'
  | 'payment.manual'
  | 'exception.raised'
  | 'exception.settled'
  | 'exception.referred'
  | 'gate.override'
  | 'tariff.scheduled'
  | 'account.changed'
  | 'staff.role_changed'
  | 'auth.sign_in'
  | 'auth.sign_in_failed'
  | 'topup.succeeded';

export interface AuditEntry {
  actorType: 'driver' | 'staff' | 'lane' | 'system';
  actorId?: string | null;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  data?: Record<string, unknown>;
  ip?: string | null;
}

/** Minimal shape of a Prisma transaction client we need, so this stays testable. */
export interface AuditWriter {
  auditEvent: { create(args: { data: Record<string, unknown> }): Promise<unknown> };
}

const REDACT = /^(pin|password|token|card|cvv|otp|secret)/i;

export function redact(data: Record<string, unknown> = {}): Record<string, unknown> {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, REDACT.test(k) ? '[redacted]' : v]));
}

export async function audit(tx: AuditWriter, e: AuditEntry): Promise<void> {
  await tx.auditEvent.create({
    data: {
      actorType: e.actorType,
      actorId: e.actorId ?? null,
      action: e.action,
      entityType: e.entityType,
      entityId: e.entityId ?? null,
      data: redact(e.data),
      ip: e.ip ?? null
    }
  });
}
