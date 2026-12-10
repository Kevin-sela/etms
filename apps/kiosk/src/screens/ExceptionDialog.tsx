/**
 * WF-05 Exception alert. UC-12 / UC-13 · FR-ETMS-12/13. No-block policy (AGENTS.md §2.3):
 * both actions end with the gate open; the second records an unpaid drive with evidence.
 * Design: V1 canvas (no V2 PNG in designs/v2) — built from DESIGN.md §4 "Dialogs" pattern.
 * TODO(api): POST /exceptions/:id/settle · POST /exceptions/:id/record-unpaid.
 */
import { useState } from 'react';
import { EXCEPTION_MESSAGES, VEHICLE_CLASSES, formatMoney } from '@etms/shared';
import { AlertIcon, AnprSnapshot, Dialog, InfoIcon } from '@etms/web-ui';
import { activeException as ex } from '../mocks.ts';

export function ExceptionDialog({ onClose }: { onClose: () => void }) {
  const [result, setResult] = useState<null | 'settled' | 'unpaid'>(null);

  if (result) {
    return (
      <Dialog title={result === 'settled' ? 'Paid – gate opening' : 'Unpaid drive recorded – gate opening'} onClose={onClose}>
        <p className="muted">
          {result === 'settled'
            ? `${formatMoney(ex.amount)} collected for ${ex.plate}. Case ${ex.caseNumber} closed.`
            : `Case ${ex.caseNumber} saved with the camera snapshot. The driver will get a payment notice.`}
        </p>
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={onClose}>
          Back to lane
        </button>
      </Dialog>
    );
  }

  return (
    <Dialog
      role="alertdialog"
      tone="fault"
      icon={
        <span
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: 'var(--fault-solid)',
            color: '#fff',
            display: 'grid',
            placeItems: 'center',
            flex: 'none'
          }}
        >
          <AlertIcon size={30} />
        </span>
      }
      title={`Payment failed – ${EXCEPTION_MESSAGES[ex.type].toLowerCase()}`}
      description={`${ex.plate} · Lane 4 · ${ex.time}. The gate will open either way.`}
      onClose={onClose}
    >
      <AnprSnapshot src="/images/suv-black-street.jpg" plate={ex.plate} caption={`Evidence · ${ex.time}`} height={200} />
      <dl className="kv">
        <div>
          <dt>Plate · class</dt>
          <dd>
            {ex.plate} · {VEHICLE_CLASSES[ex.vehicleClass]}
          </dd>
        </div>
        <div>
          <dt>Account</dt>
          <dd>{ex.account}</dd>
        </div>
        <div>
          <dt>Balance</dt>
          <dd className="text-fault">{formatMoney(ex.balance)}</dd>
        </div>
        <div>
          <dt>Toll due</dt>
          <dd>{formatMoney(ex.amount)}</dd>
        </div>
      </dl>
      <div className="callout callout--info">
        <InfoIcon />
        <div>
          <strong>What happens next</strong>
          <p>If the driver cannot pay now, record the unpaid drive. Case {ex.caseNumber} is created and a payment notice is sent.</p>
        </div>
      </div>
      <button type="button" className="btn btn--primary btn--xl btn--block" onClick={() => setResult('settled')}>
        Take {formatMoney(ex.amount)} now and open gate
      </button>
      <button type="button" className="btn btn--outline btn--lg btn--block" onClick={() => setResult('unpaid')}>
        Record unpaid drive and open gate
      </button>
    </Dialog>
  );
}
