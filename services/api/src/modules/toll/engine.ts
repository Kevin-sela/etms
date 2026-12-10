/**
 * Toll engine — lane orchestrator for UC-03 (with UC-05…13).
 * Pure business logic behind a repository interface so it can be unit-tested
 * without a database. Prisma implementation: ./prisma-repo.ts.
 *
 * Rules (AGENTS.md §2): no-block policy (always OPEN), idempotent by eventKey,
 * integer pesewas only, plain-language exception messages.
 */
import { EXCEPTION_MESSAGES, type ExceptionType, type LaneDecision, type LaneEventInput, type VehicleClass } from '@etms/shared';

export interface VehicleRecord {
  id: string;
  plate: string;
  vehicleClass: VehicleClass;
  accountId: string | null;
}

export interface TollRepo {
  /** Previously decided event with this key, if any (idempotent replay). */
  findDecision(eventKey: string): Promise<LaneDecision | null>;
  findVehicleByTag(tagNumber: string): Promise<VehicleRecord | null>;
  findVehicleByPlate(plate: string): Promise<VehicleRecord | null>;
  /** Active rate in pesewas for a class at a time, or null. */
  rateFor(vehicleClass: VehicleClass, at: Date): Promise<{ id: string; pesewas: number } | null>;
  laneDefaultRate(laneId: string): Promise<{ id: string; pesewas: number }>;
  /**
   * Atomically: lock account, check balance >= amount, debit, create transaction,
   * payment (APPROVED), receipt, audit. Returns null if the balance is insufficient
   * (nothing written).
   */
  debitAndComplete(args: {
    event: LaneEventInput; vehicle: VehicleRecord; rateId: string; pesewas: number;
  }): Promise<{ transactionId: string; receiptNumber: string; balanceAfter: number } | null>;
  /** Create transaction (EXCEPTION) + exception with evidence + audit; returns case number. */
  recordException(args: {
    event: LaneEventInput; vehicle: VehicleRecord | null; type: ExceptionType; rateId: string | null; pesewas: number;
  }): Promise<{ transactionId: string; caseNumber: string }>;
  saveDecision(eventKey: string, decision: LaneDecision): Promise<void>;
}

export interface EngineDeps {
  repo: TollRepo;
  alertKiosk?: (laneId: string, decision: LaneDecision) => void;
  notifyLowBalance?: (accountId: string, balanceAfter: number) => void;
  lowBalanceThreshold?: number;
  minPlateConfidence?: number;
}

export async function identify(repo: TollRepo, e: LaneEventInput, minConf = 0.9):
  Promise<{ vehicle: VehicleRecord | null; reason?: ExceptionType }> {
  if (e.tagNumber) {
    const v = await repo.findVehicleByTag(e.tagNumber);
    if (v) return { vehicle: v };
  }
  if (e.plate && (e.plateConfidence ?? 0) >= minConf) {
    const v = await repo.findVehicleByPlate(e.plate);
    if (v) return { vehicle: v, ...(v.accountId ? {} : { reason: 'UNREGISTERED_VEHICLE' as const }) };
    return { vehicle: null, reason: 'UNREGISTERED_VEHICLE' };
  }
  if (e.tagNumber) return { vehicle: null, reason: 'PLATE_UNREADABLE' };
  return { vehicle: null, reason: e.plate ? 'PLATE_UNREADABLE' : 'TAG_UNREADABLE' };
}

export async function fareFor(repo: TollRepo, laneId: string, vehicleClass: VehicleClass | undefined, at: Date) {
  if (vehicleClass) {
    const r = await repo.rateFor(vehicleClass, at);
    if (r) return r;
  }
  return repo.laneDefaultRate(laneId); // UC-08 alt 1a: fall back + flag for admin review
}

export async function processLaneEvent(deps: EngineDeps, e: LaneEventInput): Promise<LaneDecision> {
  const { repo } = deps;
  const prior = await repo.findDecision(e.eventKey);
  if (prior) return prior; // replay after offline mode → same answer, no second charge

  const at = new Date(e.occurredAt);
  const { vehicle, reason } = await identify(repo, e, deps.minPlateConfidence);
  const rate = await fareFor(repo, e.laneId, vehicle?.vehicleClass, at);

  let decision: LaneDecision;
  if (vehicle && vehicle.accountId && !reason) {
    const done = await repo.debitAndComplete({ event: e, vehicle, rateId: rate.id, pesewas: rate.pesewas });
    if (done) {
      decision = {
        decision: 'OPEN', transactionId: done.transactionId, receiptNumber: done.receiptNumber,
        display: { plate: vehicle.plate, vehicleClass: vehicle.vehicleClass, amountPesewas: rate.pesewas }
      };
      if (done.balanceAfter < (deps.lowBalanceThreshold ?? 5000)) deps.notifyLowBalance?.(vehicle.accountId, done.balanceAfter);
    } else {
      decision = await raise('INSUFFICIENT_BALANCE');
    }
  } else {
    decision = await raise(reason ?? 'UNREGISTERED_VEHICLE');
  }

  await repo.saveDecision(e.eventKey, decision);
  return decision;

  async function raise(type: ExceptionType): Promise<LaneDecision> {
    const ex = await repo.recordException({ event: e, vehicle, type, rateId: rate.id, pesewas: rate.pesewas });
    const d: LaneDecision = {
      decision: 'OPEN', // no-block policy (UC-12)
      transactionId: ex.transactionId,
      exception: { type, message: EXCEPTION_MESSAGES[type], caseNumber: ex.caseNumber },
      display: { plate: vehicle?.plate ?? e.plate, vehicleClass: vehicle?.vehicleClass, amountPesewas: rate.pesewas }
    };
    deps.alertKiosk?.(e.laneId, d);
    return d;
  }
}
