/**
 * A-04 Crossings & receipts history. UC-03, UC-10. Design: designs/v2/Crossings & receipts history.png
 * The Receipts nav item opens the same list filtered to tolls; each toll opens WF-03.
 * TODO(api): GET /me/crossings?month=&type= (cursor pagination).
 */
import { useState } from 'react';
import { formatMoney } from '@etms/shared';
import { KpiCard } from '@etms/web-ui';
import { PageHeader } from '../layout/Shell.tsx';
import { ActivityRow } from '../components/ActivityRow.tsx';
import { activity, monthSummary } from '../mocks.ts';

export type Filter = 'ALL' | 'TOLLS' | 'TOPUPS';
const FILTERS: Array<[Filter, string]> = [
  ['ALL', 'All'],
  ['TOLLS', 'Tolls'],
  ['TOPUPS', 'Top-ups']
];

export function Crossings({ title, initial = 'ALL' }: { title: string; initial?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initial);
  const [month, setMonth] = useState(monthSummary.label);
  const rows = activity.filter((a) => (filter === 'ALL' ? true : filter === 'TOPUPS' ? a.kind === 'TOPUP' : a.kind !== 'TOPUP'));
  const shown = month === monthSummary.label ? rows : [];
  const days = [...new Set(shown.map((r) => r.day))];
  const count = (f: Filter) => activity.filter((a) => (f === 'ALL' ? true : f === 'TOPUPS' ? a.kind === 'TOPUP' : a.kind !== 'TOPUP')).length;

  return (
    <>
      <PageHeader
        crumb={<span>History</span>}
        title={title}
        actions={
          <label className="d-select">
            <span>Month</span>
            <select value={month} onChange={(e) => setMonth(e.target.value)}>
              <option>{monthSummary.label}</option>
              <option>Oct 2026</option>
              <option>Sep 2026</option>
            </select>
          </label>
        }
      />
      <div className="d-kpis d-kpis--3">
        <KpiCard label={`Spent · ${month}`} value={formatMoney(month === monthSummary.label ? monthSummary.spent : 0)} />
        <KpiCard label="Crossings" value={month === monthSummary.label ? monthSummary.crossings : 0} />
        <KpiCard label="Disputes in review" value={activity.filter((a) => a.kind === 'DISPUTE').length} deltaTone="warning" />
      </div>
      <section className="card card--pad" aria-label={`${title} list`}>
        <div className="chips" role="group" aria-label="Filter">
          {FILTERS.map(([f, label]) => (
            <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {label}
              <span className="count">{count(f)}</span>
            </button>
          ))}
        </div>
        {shown.length === 0 && <p className="empty">Nothing here for {month}.</p>}
        {days.map((d) => (
          <div key={d} className="d-day">
            <h3 className="eyebrow">{d}</h3>
            <div className="d-list">
              {shown
                .filter((r) => r.day === d)
                .map((a) => (
                  <ActivityRow key={a.id} a={a} />
                ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
