/** One crossing / top-up row (A-04 Crossings, WF-02 Home recent activity). A toll row opens its receipt (WF-03). */
import { Link } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { AlertIcon, ChevronRightIcon, CrossingsIcon, PlusIcon, StatusPill } from '@etms/web-ui';
import type { Activity } from '../mocks.ts';

export function ActivityRow({ a }: { a: Activity }) {
  const icon =
    a.kind === 'TOPUP' ? (
      <span className="d-row__icon d-row__icon--ok">
        <PlusIcon size={22} />
      </span>
    ) : a.kind === 'DISPUTE' ? (
      <span className="d-row__icon d-row__icon--warning">
        <AlertIcon size={20} />
      </span>
    ) : (
      <span className="d-row__icon">
        <CrossingsIcon size={20} />
      </span>
    );
  const body = (
    <>
      {icon}
      <span className="d-row__text">
        <strong>{a.title}</strong>
        <span className="muted">{a.meta}</span>
      </span>
      <span className="d-row__end">
        <strong className={`num${a.amount > 0 ? ' text-ok' : ''}`}>{formatMoney(a.amount, { sign: true })}</strong>
        {a.kind === 'TOPUP' ? (
          <StatusPill status="ok" className="pill--plain">
            Top-up
          </StatusPill>
        ) : a.kind === 'DISPUTE' ? (
          <StatusPill status="warning" className="pill--plain">
            In review
          </StatusPill>
        ) : (
          <StatusPill status="ok" className="pill--plain">
            Paid
          </StatusPill>
        )}
      </span>
    </>
  );
  if (a.kind === 'TOPUP') return <div className="d-row">{body}</div>;
  return (
    <Link to={`/receipts/${a.id}`} className="d-row d-row--link" aria-label={`${a.title}, ${a.meta}, ${formatMoney(a.amount, { sign: true })}. Open receipt`}>
      {body}
      <ChevronRightIcon size={18} className="d-row__chev" />
    </Link>
  );
}

/** Accessible on/off switch (a styled checkbox with role="switch"). */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <label className="d-switch">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span aria-hidden="true" />
    </label>
  );
}
