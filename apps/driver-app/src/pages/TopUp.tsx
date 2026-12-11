/**
 * WF-02a Top-up · set amount. UC-02 · FR-ETMS-02. DESIGN.md §4 "Top-up" pattern:
 * big amount, preset chips, payment method, amount-labelled CTA. Amounts are pesewas (no floats).
 * TODO(api): POST /me/topups {amountPesewas, method} with Idempotency-Key = topUpId (generate once per attempt).
 * The account is credited only after the gateway confirms (BACKEND.md §4) — the success screen polls.
 */
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatMoney, toPesewas } from '@etms/shared';
import { CardIcon, CheckIcon, InfoIcon, MobileMoneyIcon, Spinner, useBusy } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { account, payMethods, topUpPresets } from '../mocks.ts';

const MIN = 500;
const MAX = 200000;

function parse(amount: string): number {
  try {
    return amount ? toPesewas(amount) : 0;
  } catch {
    return 0;
  }
}

export function TopUp() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('50');
  const [method, setMethod] = useState(payMethods[0]!.id);
  const { busy, run } = useBusy();
  // One idempotency key per attempt: a double click or retry can never create a second debit.
  const topUpId = useRef(crypto.randomUUID());
  const p = parse(amount);
  const error = p > 0 && p < MIN ? `Minimum top-up is ${formatMoney(MIN)}` : p > MAX ? `Maximum top-up is ${formatMoney(MAX)}` : null;
  const ok = p >= MIN && p <= MAX;
  const chosen = payMethods.find((m) => m.id === method)!;

  return (
    <>
      <PageHeader crumb={<span>Wallet</span>} title="Top up" sub={`Current balance ${formatMoney(account.balance)}`} />
      <form
        className="d-split d-split--topup"
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok || busy) return;
          void run('pay', () => navigate(`/top-up/done?amount=${p}&method=${method}&ref=${topUpId.current.slice(0, 8)}`), 1200);
        }}
      >
        <section className="card card--pad d-stack" aria-labelledby="amt-title">
          <h2 id="amt-title" className="card-title">
            1 · Amount
          </h2>
          <label className="d-amount">
            <span className="sr-only">Amount in Ghana cedis</span>
            <span className="d-amount__cur">GH₵</span>
            <input
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              aria-invalid={Boolean(error)}
              aria-describedby="amt-hint"
              onChange={(e) => {
                const next = e.target.value.replace(/[^\d.]/g, '');
                if (/^\d{0,4}(\.\d{0,2})?$/.test(next)) setAmount(next);
              }}
            />
          </label>
          <p id="amt-hint" aria-live="polite" className={error ? 'hint hint--error' : 'hint'} style={{ fontSize: 15 }}>
            {error ? `✕ ${error}` : `New balance ${formatMoney(account.balance + p)}`}
          </p>
          <div className="chips" role="group" aria-label="Quick amounts">
            {topUpPresets.map((v) => (
              <button key={v} type="button" className="chip" aria-pressed={p === v} onClick={() => setAmount(String(v / 100))}>
                {formatMoney(v).replace('.00', '')}
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 14 }}>
            Top-ups from {formatMoney(MIN)} to {formatMoney(MAX)}.
          </p>
        </section>

        <section className="card card--pad d-stack" aria-labelledby="pay-title">
          <h2 id="pay-title" className="card-title">
            2 · Pay with
          </h2>
          <div role="radiogroup" aria-labelledby="pay-title" className="d-stack" style={{ gap: 10 }}>
            {payMethods.map((m) => {
              const on = m.id === method;
              const Icon = m.kind === 'MOMO' ? MobileMoneyIcon : CardIcon;
              return (
                <button key={m.id} type="button" role="radio" aria-checked={on} className="d-method" onClick={() => setMethod(m.id)}>
                  <Icon size={22} />
                  <span>{m.label}</span>
                  {on && <CheckIcon size={20} />}
                </button>
              );
            })}
          </div>
          <div className="callout callout--info">
            <InfoIcon size={18} style={{ flex: 'none' }} />
            <span>
              {chosen.kind === 'MOMO' ? 'You will get a MoMo prompt on your phone. Approve it to finish.' : 'Your bank may ask you to confirm the payment.'}{' '}
              Your balance changes only after the payment is confirmed.
            </span>
          </div>
          <button type="submit" className="btn btn--primary btn--xl btn--block" disabled={!ok} aria-busy={busy === 'pay'}>
            {busy === 'pay' ? (
              <>
                <Spinner size={20} /> Waiting for confirmation…
              </>
            ) : ok ? (
              `Top up ${formatMoney(p)}`
            ) : (
              'Enter an amount'
            )}
          </button>
        </section>
      </form>
    </>
  );
}
