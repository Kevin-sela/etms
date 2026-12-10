import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Gate } from '../src/gate.ts';
import { checkCommand } from '../src/safety.ts';

describe('gate safety (NFR-ETMS-07)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('never closes before the vehicle has cleared', () => {
    const sent: string[] = [];
    const g = new Gate({ send: (c) => sent.push(c) });
    g.command('OPEN'); g.confirm('OPEN');
    expect(g.command('CLOSE')).toBe(false);
    expect(sent.at(-1)).toBe('OPEN');
    g.cleared();
    expect(g.command('CLOSE')).toBe(true);
  });

  it('goes to FAULT and forces OPEN when the actuator does not confirm', () => {
    const sent: string[] = [];
    const g = new Gate({ send: (c) => sent.push(c) }, 3000);
    g.command('OPEN');
    vi.advanceTimersByTime(3001);
    expect(g.state).toBe('FAULT');
    expect(sent.at(-1)).toBe('OPEN');
    expect(g.alerts.join()).toMatch(/held OPEN/);
  });

  it('a presence-sensor fault opens the gate', () => {
    const sent: string[] = [];
    const g = new Gate({ send: (c) => sent.push(c) });
    g.sensorFault();
    expect(sent.at(-1)).toBe('OPEN');
    expect(checkCommand('CLOSE', { state: 'CLOSED', vehicleCleared: true, presenceSensorOk: false }).allow).toBe(false);
  });

  it('manual CLOSE needs lane-clear confirmation', () => {
    expect(checkCommand('CLOSE', { state: 'MANUAL', vehicleCleared: false, presenceSensorOk: true }).allow).toBe(false);
    expect(checkCommand('CLOSE', { state: 'MANUAL', vehicleCleared: false, presenceSensorOk: true, laneClearConfirmed: true }).allow).toBe(true);
  });

  it('opening is always allowed', () => {
    expect(checkCommand('OPEN', { state: 'FAULT', vehicleCleared: false, presenceSensorOk: false }).allow).toBe(true);
  });
});
