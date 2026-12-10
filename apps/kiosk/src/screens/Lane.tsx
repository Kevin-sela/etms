/**
 * WF-04 Lane kiosk – manual payment. UC-04 · FR-ETMS-04 (also FR-05/06/07/08/16 display).
 * Design: designs/v2/WF-04 Lane kiosk · v2.png
 * Three steps, one primary action (NFR-05: ≤ 2 min, ≤ 3 interactions).
 * TODO(api): POST /lanes/:laneId/manual-payments (Idempotency-Key = transactionId),
 *            POST /transactions/:id/void, GET /lanes/:laneId/status (poll / SSE).
 */
import { useState } from 'react';
import { VEHICLE_CLASSES, changeDue, formatMoney, pesewas, toPesewas, type Pesewas, type VehicleClass } from '@etms/shared';
import { ZoomableImage, AnprSnapshot, Keypad, Plate, StatusPill } from '@etms/web-ui';
import { HeaderChip, KioskHeader } from '../components/KioskHeader.tsx';
import { ChangeClassDialog } from './ChangeClassDialog.tsx';
import { ExceptionDialog } from './ExceptionDialog.tsx';
import { GateOverrideDialog } from './GateOverrideDialog.tsx';
import { attendant, currentVehicle, fares, lastTransaction, laneStatus, upNext } from '../mocks.ts';

type Method = 'CASH' | 'CARD' | 'MOMO';
type Dialog = null | 'class' | 'exception' | 'override';

function parseReceived(s: string): Pesewas | null {
  if (!s) return null;
  try {
    return toPesewas(s);
  } catch {
    return null;
  }
}

export function Lane({ initialDialog = null }: { initialDialog?: Dialog }) {
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>(currentVehicle.vehicleClass ?? 'CLASS_1');
  const [method, setMethod] = useState<Method>('CASH');
  const [received, setReceived] = useState('10');
  const [dialog, setDialog] = useState<Dialog>(initialDialog);
  const [toast, setToast] = useState<string | null>(null);

  const due = pesewas(fares[vehicleClass]);
  const receivedP = parseReceived(received);
  const enough = method !== 'CASH' || (receivedP !== null && receivedP >= due);
  const change = method === 'CASH' && receivedP !== null ? changeDue(receivedP, due) : pesewas(0);
  const classLabel = VEHICLE_CLASSES[vehicleClass];

  const typeKey = (k: string) =>
    setReceived((r) => {
      const next = r === '0' && k !== '.' ? k : r + k;
      return /^\d{0,5}(\.\d{0,2})?$/.test(next) ? next : r;
    });

  const confirm = () => {
    // TODO(api): POST manual payment; show the server's receipt number. Never mark paid before 2xx.
    setToast(`✓ Paid ${formatMoney(due)} · ${method === 'MOMO' ? 'MoMo' : method[0] + method.slice(1).toLowerCase()} · gate opening`);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <>
      <KioskHeader
        title={`Lane ${laneStatus.laneNumber}`}
        subtitle={laneStatus.laneType}
        right={
          <span>
            {attendant.short} · {attendant.badge}
          </span>
        }
      >
        <HeaderChip status="closed">Gate {laneStatus.gate}</HeaderChip>
        <HeaderChip status="ok">RFID {laneStatus.rfid}</HeaderChip>
        <HeaderChip status="ok">ANPR {laneStatus.anpr}</HeaderChip>
        <HeaderChip status="warning">Queue {laneStatus.queue}</HeaderChip>
      </KioskHeader>

      <main className="k-main">
        <div className="k-left">
          <section className="card k-vehicle" aria-label="Current vehicle">
            <AnprSnapshot src={currentVehicle.photo} plate={currentVehicle.plate ?? undefined} caption={`ANPR · ${currentVehicle.capturedAt}`} height={300} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <Plate number={currentVehicle.plate ?? '—'} size={40} prefix />
                {currentVehicle.confidence !== null && <StatusPill status="ok">Read {currentVehicle.confidence}%</StatusPill>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <p className="muted">Vehicle class</p>
                  <p style={{ fontSize: 22, fontWeight: 700, color: 'var(--n-900)' }}>{classLabel}</p>
                </div>
                <button type="button" className="btn btn--lg" onClick={() => setDialog('class')}>
                  Change class
                </button>
              </div>
              <div className="k-due" aria-live="polite">
                <span className="text-brand" style={{ fontSize: 19, fontWeight: 600, color: 'var(--b-700)' }}>
                  Toll due
                </span>
                <span className="amount num">{formatMoney(due)}</span>
              </div>
            </div>
          </section>

          <section className="card" aria-labelledby="next-title" style={{ padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <h2 id="next-title" style={{ fontSize: 18, fontWeight: 600 }}>
                Up next
              </h2>
              <span className="muted">Pre-read by ANPR</span>
            </div>
            <ul className="k-next" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {upNext.map((v, i) => (
                <li
                  key={i}
                  className={v.plate ? undefined : 'unread'}
                  style={{
                    border: `1px ${v.plate ? 'solid' : 'dashed'} var(--n-200)`,
                    borderRadius: 14,
                    padding: '12px 14px',
                    display: 'flex',
                    gap: 14,
                    alignItems: 'center'
                  }}
                >
                  {v.photo && (
                    <div style={{ width: 84, flex: 'none' }}>
                      <ZoomableImage
                        height={72}
                        className="k-thumb"
                        shot={{
                          src: v.photo,
                          alt: v.plate ? `Approaching vehicle ${v.plate}` : 'Approaching vehicle, plate not read yet',
                          caption: `Up next · ${v.plate ?? 'unread plate'} · ${v.capturedAt}`
                        }}
                      />
                    </div>
                  )}
                  <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
                    <span className="plate-text" style={v.plate ? undefined : { color: 'var(--n-500)' }}>
                      {v.plate ?? 'Unread plate'}
                    </span>
                    <span className="muted">
                      {v.plate ? `Class ${v.vehicleClass?.slice(-1)}` : 'Class ?'} · {v.plate ? (v.tag === 'RFID' ? 'RFID' : 'no tag') : 'approaching'}
                      {v.vehicleClass && ` · ${formatMoney(fares[v.vehicleClass])}`}
                    </span>
                    {v.note && (
                      <span style={{ fontWeight: 600 }} className={v.note.tone === 'muted' ? 'muted' : `text-${v.note.tone}`}>
                        {v.note.tone === 'warning' ? '! ' : v.note.tone === 'info' ? 'i ' : ''}
                        {v.note.text}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <footer className="k-footer">
            <p className="last">
              Last: <strong style={{ color: 'var(--n-900)' }}>{lastTransaction.plate}</strong> · {lastTransaction.vehicleClass} ·{' '}
              {formatMoney(lastTransaction.amount)} · {lastTransaction.method} · {lastTransaction.time}
            </p>
            <button type="button" className="btn btn--fault" onClick={() => setDialog('exception')}>
              ✕ Alerts (1)
            </button>
            <button type="button" className="btn btn--warn" onClick={() => setDialog('override')}>
              Gate override
            </button>
            <button type="button" className="btn">
              Help
            </button>
          </footer>
        </div>

        <section className="card k-pay" aria-label="Payment">
          <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 12 }}>
            <legend className="eyebrow" style={{ marginBottom: 12 }}>
              1 · Payment method
            </legend>
            <div className="k-grid3">
              {(['CASH', 'CARD', 'MOMO'] as Method[]).map((m) => (
                <button key={m} type="button" className="choice" aria-pressed={method === m} onClick={() => setMethod(m)}>
                  {m === 'MOMO' ? 'MoMo' : m[0] + m.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </fieldset>

          <div style={{ display: 'grid', gap: 12 }}>
            <span className="eyebrow">2 · {method === 'CASH' ? 'Amount received' : 'Ask the driver'}</span>
            {method === 'CASH' ? (
              <>
                <div className="k-amount">
                  <output aria-label="Amount received" className="num">
                    GH₵ {received || '0'}
                  </output>
                  <span className={enough ? 'text-ok' : 'text-fault'} style={{ fontWeight: 600 }} aria-live="polite">
                    {enough ? `Change ${formatMoney(change)}` : 'Not enough'}
                  </span>
                </div>
                <div className="k-grid3">
                  {[
                    { label: 'Exact', value: String(due / 100) },
                    { label: 'GH₵ 10', value: '10' },
                    { label: 'GH₵ 20', value: '20' }
                  ].map((p) => (
                    <button key={p.label} type="button" className="btn preset" aria-pressed={received === p.value} onClick={() => setReceived(p.value)}>
                      {p.label}
                    </button>
                  ))}
                </div>
                <Keypad
                  label="Amount keypad"
                  onKey={typeKey}
                  onBackspace={() => setReceived((r) => r.slice(0, -1))}
                  bottomLeft={{ label: '.', aria: 'Decimal point', onPress: () => typeKey('.') }}
                />
              </>
            ) : (
              <div className="callout callout--info" style={{ fontSize: 16 }}>
                <span aria-hidden="true">i</span>
                {method === 'CARD'
                  ? `Ask the driver to tap or insert their card. The terminal shows ${formatMoney(due)}.`
                  : `A MoMo prompt for ${formatMoney(due)} is sent to the driver's phone. Wait for approval.`}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gap: 12, marginTop: 'auto' }}>
            <span className="eyebrow">3 · Confirm</span>
            <button type="button" className="btn btn--primary btn--xl btn--block" disabled={!enough} onClick={confirm}>
              Confirm payment and open gate
            </button>
            <button type="button" className="btn btn--danger btn--lg btn--block" onClick={() => setReceived('')}>
              Void transaction
            </button>
          </div>
        </section>
      </main>

      {toast && (
        <div className="k-toast" role="status">
          {toast}
        </div>
      )}
      {dialog === 'class' && (
        <ChangeClassDialog
          current={vehicleClass}
          onClose={() => setDialog(null)}
          onSelect={(c) => {
            setVehicleClass(c);
            setDialog(null);
          }}
        />
      )}
      {dialog === 'exception' && <ExceptionDialog onClose={() => setDialog(null)} />}
      {dialog === 'override' && <GateOverrideDialog onClose={() => setDialog(null)} />}
    </>
  );
}
