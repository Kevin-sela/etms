/**
 * A-09 Exceptions & violations queue. UC-12 / UC-13 · FR-ETMS-12/13 · A8 referral.
 * Design: designs/v2/Exceptions & violations queue (UC-12 13, A8).png
 * Filter lives in the URL (?status=OPEN&case=EX-…) so it survives refresh and can be shared.
 * TODO(api): GET /exceptions?status= · GET /exceptions/:id · POST /exceptions/:id/refer ·
 *            "Send payment notice" + "Close as resolved" need endpoints (propose in BACKEND.md).
 */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { AnprSnapshot, InfoIcon, Spinner, StatusPill, useBusy, useToast, type Status } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { exceptions, type CaseStatus } from '../mocks.ts';

const FILTERS: Array<{ key: CaseStatus | 'ALL'; label: string }> = [
  { key: 'OPEN', label: 'Open' },
  { key: 'NOTICE_SENT', label: 'Notice sent' },
  { key: 'REFERRED', label: 'Referred' },
  { key: 'RESOLVED', label: 'Resolved' },
  { key: 'ALL', label: 'All' }
];

const STATUS_VIEW: Record<CaseStatus, { status: Status; word: string }> = {
  OPEN: { status: 'warning', word: 'Open' },
  NOTICE_SENT: { status: 'info', word: 'Notice sent' },
  REFERRED: { status: 'fault', word: 'Referred' },
  RESOLVED: { status: 'ok', word: 'Resolved' }
};

export function Exceptions() {
  const [params, setParams] = useSearchParams();
  const filter = (params.get('status') ?? 'OPEN') as CaseStatus | 'ALL';
  // Status changes made on this screen (mock). TODO(api): refetch the case after each action instead.
  const [overrides, setOverrides] = useState<Record<string, CaseStatus>>({});
  const cases = exceptions.map((e) => ({ ...e, status: overrides[e.id] ?? e.status }));
  const rows = filter === 'ALL' ? cases : cases.filter((e) => e.status === filter);
  const selected = cases.find((e) => e.id === params.get('case')) ?? rows[0];
  const toast = useToast();
  const { busy, run } = useBusy();
  const setStatus = (id: string, status: CaseStatus) => setOverrides((o) => ({ ...o, [id]: status }));

  const set = (next: Record<string, string>) => setParams({ status: filter, ...(selected ? { case: selected.id } : {}), ...next });

  return (
    <>
      <PageHeader
        crumb={<span>Operations · UC-12 / UC-13</span>}
        title="Exceptions and violations"
        actions={
          <button
            type="button"
            className="btn"
            aria-busy={busy === 'export'}
            disabled={busy === 'export'}
            onClick={() => run('export', () => toast.show('Enforcement case file is ready: 1 referred case, signed link valid 7 days.', { tone: 'info' }))}
          >
            {busy === 'export' && <Spinner />}
            {busy === 'export' ? 'Preparing case file…' : 'Export for enforcement'}
          </button>
        }
      />

      <div className="chips" role="group" aria-label="Filter by status">
        {FILTERS.map((f) => {
          const n = f.key === 'ALL' ? exceptions.length : exceptions.filter((e) => e.status === f.key).length;
          return (
            <button key={f.key} type="button" className="chip" aria-pressed={filter === f.key} onClick={() => setParams({ status: f.key })}>
              {f.label}
              <span className="count">{n}</span>
            </button>
          );
        })}
      </div>

      <div className="split" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(340px, 420px)' }}>
        <section className="card" aria-label="Cases" style={{ overflow: 'hidden' }}>
          {rows.length === 0 ? (
            <p className="empty">No cases in this list.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Case</th>
                    <th scope="col">Plate</th>
                    <th scope="col">Reason</th>
                    <th scope="col" className="r">
                      Due
                    </th>
                    <th scope="col">Age</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((e) => (
                    <tr key={e.id} className="clickable" aria-selected={selected?.id === e.id} onClick={() => set({ case: e.id })}>
                      <td>
                        <button type="button" className="btn--link btn" onClick={() => set({ case: e.id })}>
                          {e.id}
                        </button>
                      </td>
                      <td>
                        <strong>{e.plate ?? '—'}</strong>
                      </td>
                      <td>{e.reason}</td>
                      <td className="r num">{formatMoney(e.due)}</td>
                      <td>{e.age}</td>
                      <td>
                        <StatusPill status={STATUS_VIEW[e.status].status} icon={false}>
                          {STATUS_VIEW[e.status].word}
                        </StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <section className="card" aria-labelledby="case-title" style={{ overflow: 'hidden' }}>
            <AnprSnapshot
              key={selected.id}
              src={selected.photo}
              plate={selected.plate ?? undefined}
              height={240}
              highlight={selected.plate ? 'ok' : 'warning'}
              caption={`${selected.lane} · ${selected.time}`}
            />
            <div style={{ padding: 24, display: 'grid', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <h2 id="case-title" className="display" style={{ fontSize: 30 }}>
                  {selected.id}
                </h2>
                <StatusPill status={STATUS_VIEW[selected.status].status} icon={false}>
                  {STATUS_VIEW[selected.status].word}
                </StatusPill>
              </div>
              <dl className="kv" style={{ fontSize: 17 }}>
                <div>
                  <dt>Plate</dt>
                  <dd>{selected.plate ?? 'Not read'}</dd>
                </div>
                <div>
                  <dt>Reason</dt>
                  <dd>{selected.reason}</dd>
                </div>
                <div>
                  <dt>Lane · time</dt>
                  <dd>
                    {selected.lane} · {selected.time}
                  </dd>
                </div>
                <div>
                  <dt>Matched account</dt>
                  <dd>{selected.account}</dd>
                </div>
                <div>
                  <dt>Amount due</dt>
                  <dd>{formatMoney(selected.due)}</dd>
                </div>
              </dl>
              <p className="callout callout--info" style={{ fontSize: 16 }}>
                <InfoIcon size={20} style={{ flex: 'none' }} />
                Grace period ends {selected.graceEnds}. Unpaid cases are referred to the Enforcement Agency (A8) automatically.
              </p>
              <button
                type="button"
                className="btn btn--primary btn--lg btn--block"
                disabled={selected.status !== 'OPEN' || busy !== null}
                aria-busy={busy === 'notice'}
                onClick={() =>
                  run('notice', () => {
                    setStatus(selected.id, 'NOTICE_SENT');
                    toast.show(`Payment notice sent for ${selected.id}. The driver has until ${selected.graceEnds}.`);
                  })
                }
              >
                {busy === 'notice' && <Spinner />}
                {busy === 'notice' ? 'Sending notice…' : 'Send payment notice'}
              </button>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <button
                  type="button"
                  className="btn btn--lg"
                  disabled={selected.status === 'REFERRED' || selected.status === 'RESOLVED' || busy !== null}
                  aria-busy={busy === 'refer'}
                  onClick={() =>
                    run('refer', () => {
                      setStatus(selected.id, 'REFERRED');
                      toast.show(`${selected.id} referred to the Enforcement Agency (A8).`, { tone: 'warning' });
                    })
                  }
                >
                  {busy === 'refer' ? 'Referring…' : 'Refer to enforcement'}
                </button>
                <button
                  type="button"
                  className="btn btn--lg"
                  disabled={selected.status === 'RESOLVED' || busy !== null}
                  onClick={() => {
                    const id = selected.id;
                    const previous = selected.status;
                    setStatus(id, 'RESOLVED');
                    toast.show(`${id} closed as resolved.`, { action: { label: 'Undo', onClick: () => setStatus(id, previous) } });
                  }}
                >
                  Close as resolved
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
