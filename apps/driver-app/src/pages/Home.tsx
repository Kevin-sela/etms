/**
 * WF-02 Account home. UC-02, UC-15 · FR-ETMS-02/15.
 * Layout from DESIGN.md §4: balance card → alert banner → vehicle + plaza → recent activity.
 * TODO(api): GET /me/account · GET /me/crossings?cursor= (first 4).
 */
import { Link } from 'react-router-dom';
import { formatMoney } from '@etms/shared';
import { AlertIcon, KpiCard, Plate, PlusIcon, StatusPill } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { ActivityRow } from '../components/ActivityRow.tsx';
import { account, activity, monthSummary, plazaStatus, vehicles } from '../mocks.ts';

export function Home() {
  const low = account.balance < account.lowBalanceThreshold;
  const active = vehicles.find((v) => v.active);
  return (
    <>
      <PageHeader crumb={<span>Driver · {account.number}</span>} title={`Good morning, ${account.first}`} />

      <div className="d-home-top">
        <section className="d-balance" aria-label={`Prepaid balance ${formatMoney(account.balance)}`}>
          <img src="/images/highway-night.jpg" alt="" />
          <div className="d-balance__content">
            <span className="d-balance__label">Prepaid balance</span>
            <strong className="d-balance__value num">{formatMoney(account.balance)}</strong>
            <span className="d-balance__meta">{account.number} · updated 07:55</span>
            <Link to="/top-up" className="btn btn--primary btn--lg d-balance__cta">
              <PlusIcon size={20} /> Top up balance
            </Link>
          </div>
        </section>

        <div className="d-stack">
          {low && (
            <div className="callout callout--warning" role="alert">
              <AlertIcon size={20} style={{ flex: 'none' }} />
              <span>
                <strong>Low balance.</strong> Top up before your next crossing so the toll is paid automatically.
              </span>
            </div>
          )}
          <div className="d-kpis">
            <KpiCard label={`Spent · ${monthSummary.label}`} value={formatMoney(monthSummary.spent)} />
            <KpiCard label="Crossings this month" value={monthSummary.crossings} />
          </div>
        </div>
      </div>

      <div className="d-split">
        <section className="card card--pad" aria-labelledby="recent-title">
          <div className="d-cardhead">
            <h2 id="recent-title" className="card-title">
              Recent activity
            </h2>
            <Link to="/crossings" className="btn btn--link">
              See all
            </Link>
          </div>
          <div className="d-list">
            {activity.slice(0, 4).map((a) => (
              <ActivityRow key={a.id} a={a} />
            ))}
          </div>
        </section>

        <div className="d-stack">
          {active && (
            <section className="card d-vehicle" aria-label="Active vehicle">
              <img src={active.photo} alt={active.model} />
              <div className="d-vehicle__body">
                <div className="d-cardhead">
                  <Plate number={active.plate} size={18} />
                  <StatusPill status="ok">Active</StatusPill>
                </div>
                <strong className="d-vehicle__model">{active.model}</strong>
                <span className="muted">Tag {active.tag}</span>
              </div>
            </section>
          )}
          <section className="card d-plaza" aria-label={`${plazaStatus.name}: ${plazaStatus.summary}`}>
            <img src="/images/aerial-toll-gate.jpg" alt="Aerial view of the motorway approaching the toll plaza" />
            <div className="d-plaza__body">
              <div className="d-cardhead">
                <strong>{plazaStatus.name}</strong>
                <StatusPill status="ok">Open</StatusPill>
              </div>
              <span className="muted">{plazaStatus.summary}</span>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
