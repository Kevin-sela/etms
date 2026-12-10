/**
 * WF-06 Gate override. UC-14 · FR-ETMS-14 · NFR-ETMS-07 (fail-safe).
 * Design: designs/v2/WF-06 Gate override · v2.png
 * Safety rules (do not remove): Force OPEN is the default; confirm needs a reason, the
 * lane-clear checkbox and a 2-second hold. The kiosk only *requests* the action; the lane
 * controller still refuses CLOSE without a clearance signal.
 * TODO(api): POST /lanes/:laneId/gate-overrides {action, reason, laneClearConfirmed: true}.
 */
import { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, Dialog, Logo, ShieldIcon, TimerIcon } from '@etms/web-ui';
import { HoldToConfirm } from '../components/HoldToConfirm.tsx';
import { attendant, gateFault, overrideReasons } from '../mocks.ts';

type Action = 'OPEN' | 'CLOSE';

export function GateOverrideDialog({ onClose }: { onClose: () => void }) {
  const [action, setAction] = useState<Action>('OPEN');
  const [reason, setReason] = useState(overrideReasons[0] ?? '');
  const [laneClear, setLaneClear] = useState(false);
  const [done, setDone] = useState(false);
  const ready = Boolean(reason) && laneClear;

  const icon = (
    <span style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--warn-solid)', display: 'grid', placeItems: 'center', flex: 'none' }}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true">
        <path d="M4 20V5" />
        <path d="M4 7h17" />
        <path d="M9 7v2.5M13 7v2.5M17 7v2.5" />
      </svg>
    </span>
  );

  if (done) {
    return (
      <Dialog
        title={`Override sent – Force ${action}`}
        description="The lane controller confirms the gate position. Watch the header strip."
        icon={<Logo />}
        onClose={onClose}
      >
        <p className="muted">
          Logged to audit trail as {attendant.badge} · {attendant.short} · reason: {reason.toLowerCase()}.
        </p>
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={onClose}>
          Back to lane
        </button>
      </Dialog>
    );
  }

  return (
    <Dialog role="alertdialog" tone="warning" icon={icon} title={`Gate ${gateFault.gate} is in FAULT state`} description={gateFault.message} onClose={onClose}>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 12 }}>
        <legend className="label" style={{ marginBottom: 12, fontSize: 17 }}>
          Choose action
        </legend>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <button type="button" className="choice" aria-pressed={action === 'OPEN'} onClick={() => setAction('OPEN')}>
            <ArrowUpIcon size={28} />
            <span style={{ fontSize: 20 }}>Force OPEN</span>
            <small>Safe default (fail-safe)</small>
          </button>
          <button type="button" className="choice" aria-pressed={action === 'CLOSE'} onClick={() => setAction('CLOSE')}>
            <ArrowDownIcon size={28} />
            <span style={{ fontSize: 20 }}>Force CLOSE</span>
            <small>Only if lane is clear</small>
          </button>
        </div>
      </fieldset>

      <label className="field">
        <span className="label" style={{ fontSize: 17 }}>
          Reason
        </span>
        <select className="select" style={{ minHeight: 60 }} value={reason} onChange={(e) => setReason(e.target.value)}>
          {overrideReasons.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>

      <label className="check card" style={{ padding: '18px 22px', fontSize: 17 }}>
        <input type="checkbox" checked={laneClear} onChange={(e) => setLaneClear(e.target.checked)} />I have checked that the lane is clear of people and
        vehicles.
      </label>

      <p id="hold-hint" className="callout callout--warning" style={{ border: 0, fontWeight: 600, fontSize: 16 }}>
        <TimerIcon />
        Hold the button for 2 seconds to confirm.
      </p>

      <HoldToConfirm label={`Confirm override – Force ${action}`} disabled={!ready} onConfirm={() => setDone(true)} />
      <button type="button" className="btn btn--outline btn--lg btn--block" onClick={onClose}>
        Cancel
      </button>
      <p className="muted" style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
        <ShieldIcon className="text-ok" />
        Logged to audit trail as {attendant.badge} · {attendant.short}
      </p>
    </Dialog>
  );
}
