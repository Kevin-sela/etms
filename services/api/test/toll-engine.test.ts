import { describe, expect, it, vi } from 'vitest';
import type { LaneDecision, LaneEventInput } from '@etms/shared';
import { processLaneEvent, type TollRepo, type VehicleRecord } from '../src/modules/toll/engine.ts';

function memoryRepo(balance: number) {
  const ama: VehicleRecord = { id: 'v1', plate: 'GR 4521-22', vehicleClass: 'CLASS_1', accountId: 'acc1' };
  const guest: VehicleRecord = { id: 'v2', plate: 'AS 5520-18', vehicleClass: 'CLASS_3', accountId: null };
  const state = { balance, debits: 0, exceptions: 0, decisions: new Map<string, LaneDecision>() };
  const repo: TollRepo = {
    findDecision: async (k) => state.decisions.get(k) ?? null,
    findVehicleByTag: async (t) => (t === '004277815531' ? ama : null),
    findVehicleByPlate: async (p) => (p === ama.plate ? ama : p === guest.plate ? guest : null),
    rateFor: async (c) => ({ CLASS_1: { id: 'r1', pesewas: 300 }, CLASS_3: { id: 'r3', pesewas: 1000 } } as Record<string, { id: string; pesewas: number }>)[c] ?? null,
    laneDefaultRate: async () => ({ id: 'rd', pesewas: 500 }),
    debitAndComplete: async ({ pesewas }) => {
      if (state.balance < pesewas) return null;
      state.balance -= pesewas; state.debits++;
      return { transactionId: `t${state.debits}`, receiptNumber: `RC-${state.debits}`, balanceAfter: state.balance };
    },
    recordException: async () => { state.exceptions++; return { transactionId: `x${state.exceptions}`, caseNumber: `EX-${state.exceptions}` }; },
    saveDecision: async (k, d) => { state.decisions.set(k, d); }
  };
  return { repo, state };
}

const ev = (over: Partial<LaneEventInput> = {}): LaneEventInput => ({
  eventKey: 'e1', laneId: 'lane-4', occurredAt: '2026-11-14T07:42:00Z', tagNumber: '004277815531', ...over
});

describe('toll engine', () => {
  it('debits the RFID balance and opens (UC-03)', async () => {
    const { repo, state } = memoryRepo(4650);
    const d = await processLaneEvent({ repo }, ev());
    expect(d.decision).toBe('OPEN');
    expect(d.receiptNumber).toBe('RC-1');
    expect(d.display.amountPesewas).toBe(300);
    expect(state.balance).toBe(4350);
  });

  it('is idempotent: replaying the same event does not charge twice', async () => {
    const { repo, state } = memoryRepo(4650);
    await processLaneEvent({ repo }, ev());
    await processLaneEvent({ repo }, ev());
    expect(state.debits).toBe(1);
    expect(state.balance).toBe(4350);
  });

  it('insufficient balance → exception but gate still OPEN (no-block, UC-12)', async () => {
    const { repo, state } = memoryRepo(200);
    const alertKiosk = vi.fn();
    const d = await processLaneEvent({ repo, alertKiosk }, ev());
    expect(d.decision).toBe('OPEN');
    expect(d.exception?.type).toBe('INSUFFICIENT_BALANCE');
    expect(d.exception?.message).toBe('Insufficient balance');
    expect(state.balance).toBe(200);
    expect(alertKiosk).toHaveBeenCalledOnce();
  });

  it('unknown tag falls back to ANPR plate (UC-13 → UC-06)', async () => {
    const { repo } = memoryRepo(4650);
    const d = await processLaneEvent({ repo }, ev({ tagNumber: '999', plate: 'GR 4521-22', plateConfidence: 0.97 }));
    expect(d.receiptNumber).toBeDefined();
  });

  it('low-confidence plate and no tag → PLATE_UNREADABLE exception', async () => {
    const { repo } = memoryRepo(4650);
    const d = await processLaneEvent({ repo }, ev({ tagNumber: undefined, plate: 'G? 11', plateConfidence: 0.4 }));
    expect(d.exception?.type).toBe('PLATE_UNREADABLE');
  });

  it('unregistered vehicle (A2) → exception with class fare', async () => {
    const { repo } = memoryRepo(0);
    const d = await processLaneEvent({ repo }, ev({ tagNumber: undefined, plate: 'AS 5520-18', plateConfidence: 0.99 }));
    expect(d.exception?.type).toBe('UNREGISTERED_VEHICLE');
    expect(d.display.amountPesewas).toBe(1000);
  });

  it('notifies on low balance after a debit (UC-15)', async () => {
    const { repo } = memoryRepo(5100);
    const notifyLowBalance = vi.fn();
    await processLaneEvent({ repo, notifyLowBalance, lowBalanceThreshold: 5000 }, ev());
    expect(notifyLowBalance).toHaveBeenCalledWith('acc1', 4800);
  });
});
