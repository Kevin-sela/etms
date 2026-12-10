/**
 * Driver accounts (tab of "Tariffs and accounts"). UC-18 · FR-ETMS-18.
 * No V2 PNG — built from the table pattern in DESIGN.md §4 and A-10 Staff accounts.
 * Phone numbers are always masked (AGENTS.md §2.7).
 * TODO(api): GET /admin/drivers?q= · PATCH /admin/drivers/:id (suspend / reactivate).
 */
import { useState } from 'react';
import { formatMoney, maskPhone } from '@etms/shared';
import { SearchIcon, StatusPill } from '@etms/web-ui';
import { PageHeader } from '../../layout/Shell.tsx';
import { drivers } from '../../mocks.ts';
import { AccountsTabs } from './AccountsTabs.tsx';

export function DriverAccounts() {
  const [q, setQ] = useState('');
  const n = q.trim().toLowerCase();
  const rows = n ? drivers.filter((d) => [d.name, d.account, d.vehicles].join(' ').toLowerCase().includes(n)) : drivers;
  return (
    <>
      <PageHeader title="Tariffs and accounts" />
      <AccountsTabs />
      <label className="a-search" style={{ background: 'var(--n-0)', maxWidth: 520 }}>
        <SearchIcon size={20} />
        <span className="sr-only">Search drivers</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name, account or plate"
          style={{ border: 0, outline: 0, flex: 1, background: 'transparent', fontSize: 17 }}
        />
      </label>
      <section className="card" aria-label="Driver accounts" style={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <p className="empty">No drivers match “{q}”.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Driver</th>
                  <th scope="col">Account</th>
                  <th scope="col">Vehicles</th>
                  <th scope="col" className="r">
                    Balance
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col" className="r">
                    Edit
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.account}>
                    <td>
                      <strong style={{ display: 'block' }}>{d.name}</strong>
                      <span className="muted">{maskPhone(d.phone)}</span>
                    </td>
                    <td className="num">{d.account}</td>
                    <td>{d.vehicles}</td>
                    <td className="r num">{formatMoney(d.balance)}</td>
                    <td>
                      <StatusPill status={d.status} className="pill--plain">
                        {d.word}
                      </StatusPill>
                    </td>
                    <td className="r">
                      <button type="button" className="btn btn--link" aria-label={`Edit ${d.name}`}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
