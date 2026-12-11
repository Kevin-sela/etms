/**
 * A-05 Account, vehicles, notifications. UC-15 opt-out · FR-ETMS-15.
 * Design: designs/v2/Account, vehicles, notifications (UC-15 opt-out).png
 * TODO(api): GET /me/account · PATCH /me/notification-prefs (propose) · POST /auth/logout.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { VEHICLE_CLASSES, formatMoney, maskPhone } from '@etms/shared';
import { ChevronRightIcon, Plate, PlusIcon, SignOutIcon, StatusPill, useToast } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { Switch } from '../components/ActivityRow.tsx';
import { account, vehicles } from '../mocks.ts';

const PREFS = [
  { id: 'receipts', title: 'Receipts after each crossing', sub: 'SMS and in-app', on: true },
  { id: 'low', title: 'Low-balance alert', sub: `Below ${formatMoney(account.lowBalanceThreshold)}`, on: true },
  { id: 'security', title: 'Security alerts', sub: 'New device sign-in', on: true },
  { id: 'news', title: 'Plaza news', sub: 'Closures and tariff changes', on: false }
];

export function Account() {
  const navigate = useNavigate();
  const toast = useToast();
  const [prefs, setPrefs] = useState(PREFS);
  const [autoTopUp, setAutoTopUp] = useState(false);
  return (
    <>
      <PageHeader
        crumb={<span>Settings</span>}
        title="Account"
        actions={
          <button type="button" className="btn btn--danger" onClick={() => navigate('/sign-in')}>
            <SignOutIcon size={18} /> Sign out
          </button>
        }
      />

      <section className="card card--pad d-profile" aria-label="Profile">
        <span className="avatar d-profile__avatar">{account.initials}</span>
        <div style={{ minWidth: 0 }}>
          <h2 className="display" style={{ fontSize: 26 }}>
            {account.name}
          </h2>
          <p className="muted">
            {maskPhone(account.phone)} · {account.number}
          </p>
        </div>
        <StatusPill status="ok">{account.status}</StatusPill>
      </section>

      <section aria-labelledby="veh-title" className="d-stack">
        <div className="d-cardhead">
          <h2 id="veh-title" className="card-title">
            Vehicles and tags
          </h2>
          <Link to="/sign-up/vehicle" className="btn btn--outline">
            <PlusIcon size={18} /> Add vehicle
          </Link>
        </div>
        <div className="d-vehicles">
          {vehicles.map((v) => (
            <article key={v.plate} className="card d-vcard">
              <img src={v.photo} alt={v.model} />
              <div className="d-vcard__body">
                <div className="d-cardhead">
                  <Plate number={v.plate} size={16} />
                  {v.active ? <StatusPill status="ok">Active</StatusPill> : <StatusPill status="warning">Pending</StatusPill>}
                </div>
                <strong>
                  {v.model} · {VEHICLE_CLASSES[v.cls].split(' – ')[0]}
                </strong>
                <span className="muted">{v.tag ? `Tag ${v.tag}` : 'Tag pending activation'}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="d-split d-split--even">
        <section className="card d-settings" aria-labelledby="notif-title">
          <h2 id="notif-title" className="card-title">
            Notifications
          </h2>
          {prefs.map((p) => (
            <div key={p.id} className="d-settings__row">
              <span>
                <strong>{p.title}</strong>
                <span className="muted">{p.sub}</span>
              </span>
              <Switch label={p.title} checked={p.on} onChange={(on) => setPrefs((xs) => xs.map((x) => (x.id === p.id ? { ...x, on } : x)))} />
            </div>
          ))}
        </section>

        <section className="card d-settings" aria-labelledby="pay-title">
          <h2 id="pay-title" className="card-title">
            Payments and help
          </h2>
          <div className="d-settings__row">
            <span>
              <strong>Auto top-up</strong>
              <span className="muted">Add GH₵ 50 when the balance drops below {formatMoney(account.lowBalanceThreshold)}</span>
            </span>
            <Switch
              label="Auto top-up"
              checked={autoTopUp}
              onChange={(on) => {
                setAutoTopUp(on);
                toast.show(on ? 'Auto top-up turned on' : 'Auto top-up turned off');
              }}
            />
          </div>
          {[
            ['Payment method', 'MTN MoMo · 4521'],
            ['Help and disputes', '']
          ].map(([k, v]) => (
            <button key={k} type="button" className="d-settings__row d-settings__link" onClick={() => toast.show(`${k}: coming soon`, { tone: 'info' })}>
              <strong>{k}</strong>
              <span className="muted" style={{ marginLeft: 'auto' }}>
                {v}
              </span>
              <ChevronRightIcon size={18} />
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
