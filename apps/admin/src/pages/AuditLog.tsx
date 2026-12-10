/**
 * A-11 Audit log. NFR-ETMS-06 (7-year, append-only). Read-only by design: no edit/delete controls.
 * Design: designs/v2/Audit log (NFR-06).png
 * TODO(api): GET /audit-events?from&action&actor&q (permission audit:read); CSV export.
 */
import { useSearchParams } from 'react-router-dom';
import { LockIcon, SearchIcon } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { auditEvents } from '../mocks.ts';

const TONE: Record<string, { bg: string; fg: string }> = {
  ok: { bg: 'var(--ok-tint)', fg: 'var(--ok-text)' },
  warning: { bg: 'var(--warn-tint)', fg: 'var(--warn-text)' },
  fault: { bg: 'var(--fault-tint)', fg: 'var(--fault-text)' },
  brand: { bg: 'var(--b-50)', fg: 'var(--b-700)' },
  neutral: { bg: 'var(--n-50)', fg: 'var(--n-700)' }
};

export function AuditLog() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const range = params.get('range') ?? 'today';
  const action = params.get('action') ?? 'all';
  const actor = params.get('actor') ?? 'all';
  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all' && key !== 'range') next.delete(key);
    else next.set(key, value);
    setParams(next);
  };
  const n = q.trim().toLowerCase();
  const now = Date.now();
  const rows = auditEvents
    .map((event, index) => ({ ...event, date: new Date(now - index * 36 * 60 * 60 * 1000) }))
    .filter(
      (event) =>
        range === 'all' ||
        (range === 'today' ? event.date.toDateString() === new Date(now).toDateString() : now - event.date.getTime() <= 7 * 24 * 60 * 60 * 1000)
    )
    .filter((event) => action === 'all' || event.action === action)
    .filter((event) => actor === 'all' || event.who === actor)
    .filter((event) => !n || [event.who, event.role, event.action, event.detail, event.source].join(' ').toLowerCase().includes(n));
  return (
    <>
      <PageHeader
        crumb={<span>Administration · NFR-ETMS-06</span>}
        title="Audit log"
        actions={
          <>
            <span className="pill pill--closed" style={{ minHeight: 44, padding: '0 16px', fontSize: 15 }}>
              <LockIcon size={16} /> Read-only · kept 7 years · cannot be edited
            </span>
            <button type="button" className="btn">
              Export CSV
            </button>
          </>
        }
      />
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <label className="a-search" style={{ background: 'var(--n-0)', flex: 1, minWidth: 280 }}>
          <SearchIcon size={20} />
          <span className="sr-only">Search audit log</span>
          <input
            value={q}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Search by user, badge, case or plate"
            style={{ border: 0, outline: 0, flex: 1, background: 'transparent', fontSize: 17 }}
          />
        </label>
        <label className="a-filter-select">
          <span>Date</span>
          <select aria-label="Filter by date" value={range} onChange={(event) => updateParam('range', event.target.value)}>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="all">All time</option>
          </select>
        </label>
        <label className="a-filter-select">
          <span>Action</span>
          <select aria-label="Filter by action" value={action} onChange={(event) => updateParam('action', event.target.value)}>
            <option value="all">All actions</option>
            {[...new Set(auditEvents.map((event) => event.action))].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="a-filter-select">
          <span>Staff</span>
          <select aria-label="Filter by staff member" value={actor} onChange={(event) => updateParam('actor', event.target.value)}>
            <option value="all">All staff</option>
            {[...new Set(auditEvents.map((event) => event.who))].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className="card" aria-label="Audit events" style={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <p className="empty">No events match “{q}”.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Time</th>
                  <th scope="col">Who</th>
                  <th scope="col">Action</th>
                  <th scope="col">Detail</th>
                  <th scope="col">Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => {
                  const t = TONE[e.tone] ?? TONE.neutral!;
                  return (
                    <tr key={e.time}>
                      <td className="muted num">{e.time}</td>
                      <td>
                        <strong>{e.who}</strong>
                        {e.role && <span className="muted"> · {e.role}</span>}
                      </td>
                      <td>
                        <span className="pill" style={{ background: t.bg, color: t.fg }}>
                          {e.action}
                        </span>
                      </td>
                      <td style={{ maxWidth: 520 }}>{e.detail}</td>
                      <td className="muted">{e.source}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
