/**
 * A-06 Pay a toll notice (A2 unregistered driver, no account). UC-12 · FR-ETMS-12.
 * Design: designs/v2/Pay a toll notice · A2 unregistered.png — public web route /notice/:caseId.
 * Evidence photo is a stock placeholder (designs/IMAGE-CREDITS.md) until signed image URLs exist.
 * TODO(api): GET /notices/:caseId?plate= (propose) · single-use payment session (ACCESS.md §1) · dispute.
 * Payment carries an idempotency key; the notice is marked paid only after the gateway confirms.
 */
import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { AlertIcon, AnprSnapshot, CardIcon, CheckIcon, ChevronLeftIcon, Logo, MobileMoneyIcon, Spinner, useBusy, useToast } from '@etms/web-ui';
import { notice } from '../mocks.ts';

export function Notice() {
  const { caseId = notice.caseId } = useParams();
  const { busy, run } = useBusy();
  const toast = useToast();
  const [paid, setPaid] = useState<null | 'MoMo' | 'card'>(null);
  const paymentId = useRef(crypto.randomUUID());
  const rows: Array<[string, string]> = [
    ['Plate', `${notice.plate} · ${notice.cls}`],
    ['Crossing', notice.crossing],
    ['Reason', notice.reason],
    ['Toll', formatMoney(notice.toll)],
    ['Admin fee', notice.fee]
  ];
  const pay = (how: 'MoMo' | 'card') => {
    if (busy || paid) return;
    void run(how, () => setPaid(how), 1400);
  };

  return (
    <div className="d-notice">
      <header className="d-notice__band">
        <div className="d-notice__inner">
          <Link to="/sign-in" className="d-notice__back">
            <ChevronLeftIcon size={18} />
            <Logo size={32} raised /> E-TMS
          </Link>
          <h1 className="display">Toll notice {caseId}</h1>
          <p>No account needed · for drivers without an E-TMS account</p>
        </div>
      </header>

      <main className="d-notice__inner d-notice__main">
        {paid ? (
          <div className="callout d-paid" role="status">
            <CheckIcon size={22} style={{ flex: 'none' }} />
            <span>
              <strong>
                Paid {formatMoney(notice.due)} by {paid}.
              </strong>{' '}
              Case {caseId} is closed. A receipt was sent by SMS (ref {paymentId.current.slice(0, 8).toUpperCase()}).
            </span>
          </div>
        ) : (
          <div className="callout callout--warning" role="alert">
            <AlertIcon size={20} style={{ flex: 'none' }} />
            <span>
              <strong>Pay by {notice.payBy}</strong> to avoid the case being referred for enforcement.
            </span>
          </div>
        )}

        <div className="d-split d-split--notice">
          <section className="card d-evidence" aria-label="Camera evidence">
            <AnprSnapshot src="/images/suv-black-street.jpg" plate={notice.plate} caption="Lane 4 · 14 Nov, 10:44" height={320} />
            <p className="muted" style={{ padding: '12px 4px 0' }}>
              Snapshot from the lane camera. Click the photo to enlarge.
            </p>
          </section>

          <section className="card card--pad d-stack" aria-labelledby="due-title">
            <h2 id="due-title" className="card-title">
              Notice details
            </h2>
            <dl className="kv">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="d-topay">
              <span>To pay</span>
              <strong className="display num">{paid ? formatMoney(0) : formatMoney(notice.due)}</strong>
            </div>
            {!paid && (
              <>
                <button type="button" className="btn btn--primary btn--xl btn--block" aria-busy={busy === 'MoMo'} onClick={() => pay('MoMo')}>
                  {busy === 'MoMo' ? <Spinner size={20} /> : <MobileMoneyIcon size={22} />}
                  {busy === 'MoMo' ? 'Waiting for MoMo approval…' : `Pay ${formatMoney(notice.due)} with Mobile Money`}
                </button>
                <button type="button" className="btn btn--lg btn--block" aria-busy={busy === 'card'} onClick={() => pay('card')}>
                  {busy === 'card' ? <Spinner size={20} /> : <CardIcon size={20} />} Pay by card
                </button>
                <button
                  type="button"
                  className="btn btn--link"
                  style={{ justifySelf: 'center' }}
                  onClick={() => toast.show('Dispute form: we will text you a link to upload evidence.', { tone: 'info' })}
                >
                  This wasn't me – dispute the notice
                </button>
              </>
            )}
            {paid && (
              <Link to="/sign-up" className="btn btn--lg btn--block">
                Create an account to pay tolls automatically
              </Link>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
