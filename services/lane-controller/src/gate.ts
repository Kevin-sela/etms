/** Gate state machine (UC-11) built on the safety rules. */
import type { GateState } from '@etms/shared';
import { checkCommand, onConfirmTimeout, type GateCommand } from './safety.ts';

export interface GateHardware {
  send(cmd: GateCommand): void;
}

export class Gate {
  state: GateState = 'CLOSED';
  vehicleCleared = false;
  presenceSensorOk = true;
  alerts: string[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(private hw: GateHardware, private confirmTimeoutMs = 3000) {}

  command(cmd: GateCommand, opts: { laneClearConfirmed?: boolean } = {}): boolean {
    const v = checkCommand(cmd, { state: this.state, vehicleCleared: this.vehicleCleared, presenceSensorOk: this.presenceSensorOk, ...opts });
    if (!v.allow) {
      this.alerts.push(v.reason);
      this.apply(v.fallback);
      return false;
    }
    this.apply(cmd);
    return true;
  }

  /** Called by the actuator when it reaches a position. */
  confirm(position: 'OPEN' | 'CLOSED') {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.state = position;
    if (position === 'OPEN') this.vehicleCleared = false;
  }

  /** Presence loop says the vehicle has passed. */
  cleared() {
    this.vehicleCleared = true;
  }

  sensorFault() {
    this.presenceSensorOk = false;
    this.alerts.push('Presence sensor fault');
    this.apply('OPEN');
  }

  private apply(cmd: GateCommand) {
    this.state = cmd === 'OPEN' ? 'OPENING' : 'CLOSING';
    this.hw.send(cmd);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const t = onConfirmTimeout();
      this.state = t.state;
      this.alerts.push(t.alert);
      this.hw.send(t.command);
    }, this.confirmTimeoutMs);
  }
}
