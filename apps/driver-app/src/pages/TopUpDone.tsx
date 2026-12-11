/**
 * WF-02b Top-up successful. UC-02. Success screen with the next step (DESIGN.md §4).
 * TODO(api): poll GET /me/topups/:id until SUCCEEDED / FAILED; show "Waiting for MoMo approval" while PENDING.
 */
import { Link, useSearchParams } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { CheckIcon } from '@etms/web-ui';
import { account, payMethods } from '../mocks.ts';

export function TopUpDone() {
  const [params] = useSearchParams();
  const raw = params.get('amount') ?? '5000';
  const p = /^\d{1,7}$/.test(raw) ? Number.parseInt(raw, 10) : 0;
  const method = payMethods.find((m) => m.id === params.get('method')) ?? payMethods[0]!;
  return (
    <div className="d-done">
      <section className="card card--pad d-done__card" aria-labelledby="done-title">
        <span className="d-done__tick" aria-hidden="true">
          <CheckIcon size={44} strokeWidth={2.4} />
        </span>
        <h1 id="done-title" className="display">
          Top-up successful
        </h1>
        <p className="muted" style={{ fontSize: 17 }}>
          {formatMoney(p)} was added from {method.label}.
        </p>
        <dl className="kv d-done__kv">
          <div>
            <dt>New balance</dt>
            <dd className="num">{formatMoney(account.balance + p)}</dd>
          </div>
          <div>
            <dt>Reference</dt>
            <dd>TU-2026-554210</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>14 Nov 2026, 07:55</dd>
          </div>
        </dl>
        <p className="muted">Your next toll will be paid automatically when your tag is read.</p>
        <div className="d-done__actions">
          <Link to="/" className="btn btn--primary btn--lg btn--block">
            Back to home
          </Link>
          <Link to="/account" className="btn btn--lg btn--block">
            Turn on auto top-up
          </Link>
        </div>
      </section>
    </div>
  );
}
