/**
 * A-08 Kiosk shift start — badge + PIN + lane checks. UC-16, NFR-05, ACCESS (A3).
 * Design: designs/v2/Kiosk shift start · badge + PIN + lane checks.png
 * TODO(api): POST /auth/login {badge, pin, deviceId}; GET /lanes/:laneId/status?checks=true.
 */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { StatusPill, Keypad } from '@etms/web-ui';
import { KioskHeader } from '../components/KioskHeader.tsx';
import { attendant, laneChecks, laneStatus, openingFloat } from '../mocks.ts';

const PIN_LENGTH = 4;
const DEMO_PIN = '1234';

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  return now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Accra' });
}

export function ShiftStart() {
  const navigate = useNavigate();
  const clock = useClock();
  const [pin, setPin] = useState('');
  const hasFault = laneChecks.some((c) => c.state === 'fault');
  const ready = pin.length === PIN_LENGTH && !hasFault;

  return (
    <>
      <KioskHeader
        title="Start shift"
        subtitle={`Lane ${laneStatus.laneNumber} kiosk`}
        right={
          <span className="display" style={{ fontSize: 30, color: '#fff' }}>
            {clock}
          </span>
        }
      />
      <main className="k-main" style={{ gridTemplateColumns: 'minmax(0,1.6fr) minmax(360px,1fr)' }}>
        <section className="card card--pad" aria-labelledby="checks-title" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 36 }}>
          <h2 id="checks-title" style={{ fontSize: 28, fontWeight: 600 }}>
            Lane checks
          </h2>
          <p className="muted" style={{ fontSize: 17 }}>
            The kiosk checks the lane before you take payments. Fix any red item before opening.
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 14 }}>
            {laneChecks.map((c) => (
              <li key={c.id} className="k-check">
                <StatusPill status={c.state} icon={false}>
                  {c.state === 'ok' ? '✓ OK' : c.state === 'warning' ? '! CHECK' : '✕ FAULT'}
                </StatusPill>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 19, color: 'var(--n-900)' }}>{c.name}</p>
                  <p className="muted" style={{ fontSize: 16 }}>
                    {c.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div
            className="callout callout--soft"
            style={{ marginTop: 'auto', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', fontSize: 17 }}
          >
            <span>Opening cash float</span>
            <strong className="display num" style={{ fontSize: 30, color: 'var(--n-900)' }}>
              {formatMoney(openingFloat)}
            </strong>
          </div>
        </section>

        <section className="card card--pad" aria-labelledby="badge-title" style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: 36 }}>
          <h2 id="badge-title" style={{ fontSize: 28, fontWeight: 600 }}>
            Badge sign in
          </h2>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px' }}>
            <span
              aria-hidden="true"
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'var(--b-100)',
                color: 'var(--b-700)',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                fontSize: 22
              }}
            >
              {attendant.initials}
            </span>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: 19, color: 'var(--n-900)' }}>{attendant.name}</p>
              <p className="muted">
                Badge {attendant.badge} · tapped {attendant.tappedAt}
              </p>
            </div>
            <StatusPill status="ok" className="pill--plain">
              Card read
            </StatusPill>
          </div>
          <div className="field">
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="label" id="pin-label">
                Enter PIN
              </span>
              <button type="button" className="btn btn--link" onClick={() => setPin(DEMO_PIN)}>
                Use demo PIN {DEMO_PIN}
              </button>
            </span>
            <div className="pin-boxes" role="img" aria-labelledby="pin-label" aria-description={`${pin.length} of ${PIN_LENGTH} digits entered`}>
              {Array.from({ length: PIN_LENGTH }, (_, i) => (
                <span key={i} className={i < pin.length ? 'filled' : undefined} />
              ))}
            </div>
            <span className="sr-only" aria-live="polite">
              {pin.length} of {PIN_LENGTH} digits entered
            </span>
          </div>
          <Keypad
            label="PIN keypad"
            onKey={(k) => setPin((p) => (p.length < PIN_LENGTH ? p + k : p))}
            onBackspace={() => setPin((p) => p.slice(0, -1))}
            bottomLeft={{ label: 'C', aria: 'Clear PIN', onPress: () => setPin('') }}
          />
          <button type="button" className="btn btn--primary btn--xl btn--block" disabled={!ready} onClick={() => navigate('/lane')}>
            Open Lane {laneStatus.laneNumber}
          </button>
          {hasFault && <p className="hint hint--error">A lane check has failed. Call a technician before opening.</p>}
        </section>
      </main>
    </>
  );
}
