/**
 * WF-09 Tariffs (tab of "Tariffs and accounts"). UC-18 · FR-ETMS-18 · NFR-08 · HE-12.
 * Design: designs/v2/WF-09 Tariffs & accounts · v2.png
 * Rules (AGENTS.md §2.8): rate > 0.00, scheduled via "Effective from" (never instant),
 * confirm step, audit-logged, reaches every lane ≤ 5 min.
 * TODO(api): GET /tariffs · GET /tariffs/history · POST /tariffs {vehicleClass, amountPesewas, effectiveFrom}.
 */
import { useState } from 'react';
import { formatMoney, toPesewas } from '@etms/shared';
import { CalendarIcon, CheckIcon, ClockIcon, Dialog, InfoIcon, PencilIcon, PlusIcon, ShieldIcon } from '@etms/web-ui';
import { PageHeader } from '../../layout/Shell.tsx';
import { tariffHistory, tariffs } from '../../mocks.ts';
import { AccountsTabs } from './AccountsTabs.tsx';

function validateRate(s: string): string | null {
  try {
    return toPesewas(s) > 0 ? null : 'Must be more than 0.00';
  } catch {
    return 'Enter an amount like 7.00';
  }
}

export function Tariffs() {
  const [editing, setEditing] = useState<number | null>(2);
  const [rate, setRate] = useState('7.00');
  const [effective, setEffective] = useState('2027-01-01T00:00');
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const row = tariffs.find((t) => t.cls === editing);
  const rateError = validateRate(rate);
  const dateError = !effective || new Date(effective).getTime() <= Date.now() ? 'Pick a time in the future. Changes are never instant.' : null;
  const effectiveLabel = effective
    ? new Date(effective).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <>
      <PageHeader title="Tariffs and accounts" />
      <AccountsTabs />
      <div className="split" style={{ gridTemplateColumns: 'minmax(0,1fr) 560px' }}>
        <div style={{ display: 'grid', gap: 24 }}>
          <section className="card" aria-label="Rates by class" style={{ overflow: 'hidden' }}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col">Description</th>
                  <th scope="col" className="r">
                    Rate
                  </th>
                  <th scope="col">Effective</th>
                  <th scope="col" className="r">
                    Edit
                  </th>
                </tr>
              </thead>
              <tbody>
                {tariffs.map((t) => (
                  <tr key={t.cls} aria-selected={editing === t.cls}>
                    <td>
                      <strong>{t.cls}</strong>
                    </td>
                    <td>{t.desc}</td>
                    <td className="r num">
                      <strong>{formatMoney(t.rate)}</strong>
                    </td>
                    <td className="muted">{t.effective}</td>
                    <td className="r">
                      <button
                        type="button"
                        className={editing === t.cls ? 'btn btn--primary' : 'btn'}
                        style={{ minHeight: 44, width: 48, padding: 0 }}
                        aria-label={`Edit rate for class ${t.cls}, ${t.desc}`}
                        onClick={() => {
                          setEditing(t.cls);
                          setRate((t.rate / 100).toFixed(2));
                          setSaved(null);
                        }}
                      >
                        <PencilIcon size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <div>
            <button type="button" className="btn btn--dashed" style={{ minHeight: 56 }}>
              <PlusIcon size={18} /> Add class
            </button>
          </div>
          <section className="card card--pad" aria-labelledby="hist-title">
            <h2 id="hist-title" className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <ClockIcon size={22} /> Change history
            </h2>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
              {saved && (
                <li style={{ display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: 16 }}>
                  <span className="muted">Scheduled</span>
                  <span>{saved}</span>
                  <span className="muted">Esi Mensah</span>
                </li>
              )}
              {tariffHistory.map((h) => (
                <li key={h.text} style={{ display: 'grid', gridTemplateColumns: '140px 1fr auto', gap: 16 }}>
                  <span className="muted">{h.date}</span>
                  <span style={{ color: 'var(--n-900)' }}>{h.text}</span>
                  <span className="muted">{h.by}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {row ? (
          <form
            className="card card--selected"
            aria-labelledby="edit-title"
            style={{ overflow: 'hidden', boxShadow: 'var(--shadow-raised)' }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!rateError && !dateError) setConfirming(true);
            }}
          >
            <div style={{ background: 'var(--b-50)', padding: '24px 28px' }}>
              <h2 id="edit-title" className="display" style={{ fontSize: 28 }}>
                Edit rate – Class {row.cls}
              </h2>
              <p className="muted">{row.desc}</p>
            </div>
            <div style={{ padding: 28, display: 'grid', gap: 20 }}>
              <div>
                <p className="muted">Current rate</p>
                <p className="display num" style={{ fontSize: 34, color: 'var(--n-900)' }}>
                  {formatMoney(row.rate)}
                </p>
              </div>
              <label className="field">
                <span className="label">New rate (GH₵)</span>
                <input
                  className="input input--active num"
                  inputMode="decimal"
                  value={rate}
                  aria-invalid={Boolean(rateError)}
                  aria-describedby="rate-hint"
                  onChange={(e) => setRate(e.target.value)}
                  style={{ fontSize: 22 }}
                />
                <span id="rate-hint" className={rateError && rate !== '' ? 'hint hint--error' : 'hint'} aria-live="polite">
                  {rateError && rate !== '' ? rateError : 'Must be more than 0.00'}
                </span>
              </label>
              <label className="field">
                <span className="label">Effective from</span>
                <span style={{ position: 'relative' }}>
                  <CalendarIcon size={20} className="text-brand" style={{ position: 'absolute', left: 16, top: 16 }} />
                  <input
                    type="datetime-local"
                    className="input"
                    value={effective}
                    aria-invalid={Boolean(dateError)}
                    aria-describedby="date-hint"
                    onChange={(e) => setEffective(e.target.value)}
                    style={{ paddingLeft: 46 }}
                  />
                </span>
                {dateError && (
                  <span id="date-hint" className="hint hint--error">
                    {dateError}
                  </span>
                )}
              </label>
              <p className="callout callout--soft" style={{ fontSize: 16 }}>
                <InfoIcon size={20} className="text-info" style={{ flex: 'none' }} />
                Sent to every lane within 5 minutes of the effective time.
              </p>
              <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={Boolean(rateError || dateError)}>
                <CheckIcon size={20} /> Save change
              </button>
              <button type="button" className="btn btn--outline btn--lg btn--block" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <p className="muted" style={{ display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}>
                <ShieldIcon size={18} className="text-ok" /> You will be asked to confirm. Logged in audit trail.
              </p>
            </div>
          </form>
        ) : (
          <div className="card empty">
            <PencilIcon size={28} />
            <p>Pick a class to schedule a new rate.</p>
          </div>
        )}
      </div>

      {confirming && row && (
        <Dialog
          title={`Schedule Class ${row.cls} rate change?`}
          description="Drivers see the new rate from the effective time. This is logged with your name."
          onClose={() => setConfirming(false)}
        >
          <dl className="kv" style={{ fontSize: 17 }}>
            <div>
              <dt>Class</dt>
              <dd>
                {row.cls} · {row.desc}
              </dd>
            </div>
            <div>
              <dt>Rate</dt>
              <dd>
                {formatMoney(row.rate)} → {formatMoney(toPesewas(rate))}
              </dd>
            </div>
            <div>
              <dt>Effective from</dt>
              <dd>{effectiveLabel}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="btn btn--primary btn--lg btn--block"
            onClick={() => {
              setSaved(`Class ${row.cls}: ${formatMoney(row.rate)} → ${formatMoney(toPesewas(rate))} · from ${effectiveLabel}`);
              setConfirming(false);
              setEditing(null);
            }}
          >
            Schedule rate change
          </button>
          <button type="button" className="btn btn--outline btn--lg btn--block" onClick={() => setConfirming(false)}>
            Go back
          </button>
        </Dialog>
      )}
    </>
  );
}
