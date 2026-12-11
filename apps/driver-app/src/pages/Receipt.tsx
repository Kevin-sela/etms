/**
 * WF-03 Digital receipt. UC-10 · FR-ETMS-10 · HE-20 (report a problem).
 * TODO(api): GET /me/receipts/:id · GET /me/receipts/:id.pdf · POST /me/receipts/:id/disputes.
 */
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { AlertIcon, DownloadIcon, InfoIcon, Plate, ShareIcon, Spinner, StatusPill, useBusy, useToast } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { receipt } from '../mocks.ts';

export function Receipt() {
  const { id = '' } = useParams();
  const r = receipt(id);
  const toast = useToast();
  const { busy, run } = useBusy();
  const [disputed, setDisputed] = useState(r.disputed);
  const rows: Array<[string, string]> = [
    ['Plaza · lane', `${r.plaza} · ${r.lane}`],
    ['Date and time', r.when],
    ['Vehicle class', r.cls],
    ['Paid with', r.method],
    ['Tag', r.tag],
    ['Balance after', formatMoney(r.balanceAfter)]
  ];
  return (
    <>
      <PageHeader
        crumb={
          <>
            <Link to="/receipts">Receipts</Link>
            <span aria-hidden="true">/</span>
            <span>{r.number}</span>
          </>
        }
        title="Receipt"
      />
      <div className="d-split d-split--receipt">
        <section className="card d-receipt" aria-label={`Receipt ${r.number}`}>
          <div className="d-receipt__head">
            <span>Toll paid</span>
            <strong className="display num">{formatMoney(r.amount)}</strong>
            {disputed ? <StatusPill status="warning">In review</StatusPill> : <StatusPill status="ok">Paid</StatusPill>}
          </div>
          <div className="d-receipt__body">
            <Plate number={r.plate} />
            <dl className="kv">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className="muted d-receipt__no">Receipt {r.number}</p>
          </div>
        </section>

        <section className="card card--pad d-stack" aria-label="Receipt actions">
          <h2 className="card-title">Keep or share</h2>
          <button
            type="button"
            className="btn btn--lg btn--block"
            aria-busy={busy === 'pdf'}
            onClick={() => run('pdf', () => toast.show(`Receipt ${r.number} downloaded`))}
          >
            {busy === 'pdf' ? <Spinner /> : <DownloadIcon size={20} />} Download PDF
          </button>
          <button
            type="button"
            className="btn btn--lg btn--block"
            onClick={() => {
              const text = `E-TMS receipt ${r.number} · ${formatMoney(r.amount)} · ${r.when}`;
              if (navigator.share) navigator.share({ title: 'E-TMS receipt', text }).catch(() => undefined);
              else void navigator.clipboard?.writeText(text).then(() => toast.show('Receipt details copied'));
            }}
          >
            <ShareIcon size={20} /> Share receipt
          </button>
          {disputed ? (
            <div className="callout callout--info">
              <InfoIcon size={18} style={{ flex: 'none' }} />
              <span>Your dispute is in review. We will text you the outcome within 5 working days.</span>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn--danger btn--block"
              aria-busy={busy === 'dispute'}
              onClick={() =>
                run('dispute', () => {
                  setDisputed(true);
                  toast.show('Dispute sent. The charge is now in review.');
                })
              }
            >
              {busy === 'dispute' ? <Spinner /> : <AlertIcon size={18} />} Report a problem with this charge
            </button>
          )}
        </section>
      </div>
    </>
  );
}
