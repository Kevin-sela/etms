/**
 * WF-08 Traffic and revenue report. UC-17 · FR-ETMS-17.
 * Design: designs/v2/WF-08 Reports · v2.png
 * Filters in URL (?groupBy=day). TODO(api): GET /reports/traffic-revenue?from&to&plaza&groupBy,
 * exports GET /reports/traffic-revenue.csv / .pdf (permission report:export).
 */
import { useSearchParams } from 'react-router-dom';
import { formatMoney, toPesewas } from '@etms/shared';
import { CalendarIcon, DownloadIcon, FileIcon, KpiCard, PinIcon, cx } from '@etms/web-ui';
import { report } from '../mocks.ts';

const GROUPS = ['day', 'week', 'plaza'] as const;
const DATES = report.byDay.map((_, index) => `2026-11-${String(index + 1).padStart(2, '0')}`);
const PLAZAS = [
  { name: 'Accra–Tema Plaza', share: 0.54 },
  { name: 'Kasoa Toll Plaza', share: 0.28 },
  { name: 'Kpone Barrier', share: 0.18 }
];

export function Reports() {
  const [params, setParams] = useSearchParams();
  const groupParam = params.get('groupBy');
  const groupBy = GROUPS.includes(groupParam as (typeof GROUPS)[number]) ? (groupParam as (typeof GROUPS)[number]) : 'day';
  const from = params.get('from') ?? DATES[0]!;
  const to = params.get('to') ?? DATES[DATES.length - 1]!;
  const plaza = params.get('plaza') ?? 'all';
  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next);
  };
  const inRange = from <= to ? report.byDay.filter((_, index) => DATES[index]! >= from && DATES[index]! <= to) : [];
  const selectedPlaza = PLAZAS.find((item) => item.name === plaza);
  const plazaShare = selectedPlaza?.share ?? 1;
  const totalFactor = (inRange.length / report.byDay.length) * plazaShare;
  const totals = {
    vehicles: Math.round(Number(report.totals.vehicles.replaceAll(',', '')) * totalFactor),
    revenue: Math.round(report.totals.revenuePesewas * totalFactor),
    exceptions: Math.round(Number(report.totals.exceptions) * totalFactor)
  };
  const series =
    groupBy === 'plaza'
      ? PLAZAS.filter((item) => plaza === 'all' || item.name === plaza).map((item) => ({
          label: item.name.replace(' Toll Plaza', '').replace(' Plaza', ''),
          value: inRange.reduce((sum, day) => sum + day.value, 0) * item.share
        }))
      : groupBy === 'week'
        ? inRange.length
          ? [{ label: `${from.slice(5)} – ${to.slice(5)}`, value: inRange.reduce((sum, day) => sum + day.value, 0) * plazaShare }]
          : []
        : inRange.map((day) => ({ ...day, value: day.value * plazaShare }));
  const max = Math.max(0, ...series.map((item) => item.value));
  const top = series.find((item) => item.value === max);
  const chartTitle = `Revenue by ${groupBy} (GH₵)`;

  return (
    <>
      <h1 className="display" style={{ fontSize: 40 }}>
        Traffic and revenue report
      </h1>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <label className="a-report-filter">
          <CalendarIcon size={20} className="text-brand" />
          <span>From</span>
          <input
            aria-label="Report start date"
            type="date"
            min={DATES[0]}
            max={DATES[DATES.length - 1]}
            value={from}
            onChange={(event) => updateParam('from', event.target.value)}
          />
        </label>
        <label className="a-report-filter">
          <CalendarIcon size={20} className="text-brand" />
          <span>To</span>
          <input
            aria-label="Report end date"
            type="date"
            min={DATES[0]}
            max={DATES[DATES.length - 1]}
            value={to}
            onChange={(event) => updateParam('to', event.target.value)}
          />
        </label>
        <label className="a-report-filter">
          <PinIcon size={20} className="text-brand" />
          <select aria-label="Filter by plaza" value={plaza} onChange={(event) => updateParam('plaza', event.target.value)}>
            <option value="all">All plazas</option>
            {PLAZAS.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="segmented" role="group" aria-label="Group by">
          {GROUPS.map((g) => (
            <button key={g} type="button" aria-pressed={groupBy === g} onClick={() => updateParam('groupBy', g)}>
              {g[0]!.toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
        <div className="a-actions" style={{ marginLeft: 'auto' }}>
          <button type="button" className="btn btn--outline">
            <DownloadIcon size={18} /> Export CSV
          </button>
          <button type="button" className="btn btn--primary">
            <FileIcon size={18} /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid-kpi">
        <KpiCard label="Vehicles" value={totals.vehicles.toLocaleString()} delta={report.totals.vehiclesDelta} />
        <KpiCard label="Revenue" value={formatMoney(totals.revenue).replace('.00', '')} delta={report.totals.revenueDelta} />
        <KpiCard label="Exceptions" value={totals.exceptions.toLocaleString()} delta={report.totals.exceptionsNote} deltaTone="muted" />
        <KpiCard label="Paid by RFID" value={report.totals.rfid} delta={report.totals.rfidDelta} />
      </div>

      <div className="split split--wide" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)' }}>
        <section className="card card--pad" aria-labelledby="chart-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
            <h2 id="chart-title" className="card-title">
              {chartTitle}
            </h2>
            <span className="muted">{top ? `Highest: ${top.label}` : 'No data for this range'}</span>
          </div>
          <figure style={{ margin: 0 }}>
            {series.length ? (
              <div className="bars" role="img" aria-label={`${chartTitle}. Highest ${top?.label}: ${top?.value.toFixed(1)} thousand cedis.`}>
                {series.map((d) => (
                  <div key={d.label}>
                    <span className={cx('num', d.value === max ? 'text-brand' : undefined)} style={{ fontWeight: 600 }}>
                      {d.value.toFixed(1)}k
                    </span>
                    <span className={cx('b', d.value === max && 'b--hi')} style={{ height: `${max ? (d.value / max) * 85 : 0}%` }} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">No report data for the selected date range.</p>
            )}
            <div className="bar-labels" aria-hidden="true">
              {series.map((d) => (
                <span key={d.label}>{d.label}</span>
              ))}
            </div>
          </figure>
        </section>

        <section className="card card--pad" aria-labelledby="class-title">
          <h2 id="class-title" className="card-title" style={{ marginBottom: 20 }}>
            By vehicle class
          </h2>
          <div className="card card--flat" style={{ overflow: 'hidden' }}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col" className="r">
                    Vehicles
                  </th>
                  <th scope="col" className="r">
                    Revenue (GH₵)
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.byClass.map((r) => {
                  const vehicles = Math.round(Number(r.vehicles.replaceAll(',', '')) * totalFactor);
                  const revenue = Math.round(toPesewas(r.revenue.replaceAll(',', '')) * totalFactor);
                  return (
                    <tr key={r.cls}>
                      <td>{r.cls}</td>
                      <td className="r num">{vehicles.toLocaleString()}</td>
                      <td className="r num" style={{ fontWeight: 600 }}>
                        {formatMoney(revenue)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td>Total</td>
                  <td className="r num">{totals.vehicles.toLocaleString()}</td>
                  <td className="r num">{formatMoney(totals.revenue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="muted" style={{ marginTop: 16 }}>
            Sample data for the design. Figures reconcile with the summary cards.
          </p>
        </section>
      </div>
    </>
  );
}
