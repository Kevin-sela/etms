/**
 * Gate fail-safe (NFR-ETMS-07). PROTECTED FILE: the guard-files hook blocks agent
 * edits unless a human sets ETMS_ALLOW_SAFETY_EDIT=1.
 *
 * Rules:
 *  - CLOSE only when the presence loop reports the vehicle has cleared.
 *  - No position confirmation within CONFIRM_TIMEOUT_MS → FAULT → force OPEN + alert.
 *  - Any sensor/communication fault → OPEN.
 *  - Heartbeat to the API lost > HEARTBEAT_LOSS_MS → offline mode (gate stays usable, fails OPEN).
 */
import type { GateState } from '@etms/shared';

export const CONFIRM_TIMEOUT_MS = 3000;
export const HEARTBEAT_LOSS_MS = 5000;

export type GateCommand = 'OPEN' | 'CLOSE';
export interface SafetyInputs {
  state: GateState;
  vehicleCleared: boolean;
  presenceSensorOk: boolean;
  laneClearConfirmed?: boolean; // manual override only
}

export type Verdict = { allow: true } | { allow: false; reason: string; fallback: GateCommand };

export function checkCommand(cmd: GateCommand, s: SafetyInputs): Verdict {
  if (cmd === 'OPEN') return { allow: true }; // opening is always the safe direction
  if (!s.presenceSensorOk) return { allow: false, reason: 'Presence sensor fault', fallback: 'OPEN' };
  if (s.state === 'FAULT') return { allow: false, reason: 'Gate is in FAULT; use manual override', fallback: 'OPEN' };
  if (s.state === 'MANUAL' && !s.laneClearConfirmed) return { allow: false, reason: 'Lane-clear confirmation required', fallback: 'OPEN' };
  if (!s.vehicleCleared && s.state !== 'MANUAL') return { allow: false, reason: 'Vehicle has not cleared the barrier', fallback: 'OPEN' };
  return { allow: true };
}

/** State after a command with no confirmation inside the timeout. */
export function onConfirmTimeout(): { state: GateState; command: GateCommand; alert: string } {
  return { state: 'FAULT', command: 'OPEN', alert: 'Gate did not confirm position — held OPEN, attendant alerted' };
}
